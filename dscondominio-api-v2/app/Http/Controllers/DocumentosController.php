<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Mail\ElasticEmail;
use App\Models\Condominio;
use App\Models\Documento;
use App\Models\FilaEmails;
use App\Models\Usuario;
use App\Models\Arquivo;
use App\Models\TipoDocumento;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Mime\MimeTypes;

class DocumentosController extends Controller {

    public function __construct()
    {
        $this->middleware('auth:api');

        parent::__construct();
    }

    public function index(Request $request)
    {
        $documentos = DB::table('documentos as d')
            ->whereNull('d.deleted_at');

        if($request->get('condominio')) {
            $documentos = $documentos->where('d.condominio_id', $request->get('condominio'));
        }

        if(!$request->get('condominio')) {
            $condominios = Usuario::getCondominiosUsuarioToken($this->authorizationKey);

            if(!empty($condominios)) {
                $documentos = $documentos->whereIn('d.condominio_id', $condominios);
            }
        }

        if($request->get('tipo')) {
            $tipoDocumento = TipoDocumento::where(DB::raw('lower(slug)'), strtolower($request->get('tipo')))->first();
            $documentos = $documentos->where('d.tipo_id', $tipoDocumento->id);
        }

        if($request->get('limit')) {
            $documentos = $documentos->limit($request->get('limit'));
        }

            $documentos = $documentos->select(
                'd.id', 'd.titulo', 'd.tipo_id', 'd.condominio_id', 'd.arquivo_id',
                'c.nome as condominio', 'c.id as condominio_id', 'a.hash', 'a.extensao', 't.nome as tipo'
            )
            ->orderBy('d.created_at', 'desc')
            ->join('arquivos as a', 'd.arquivo_id', '=', 'a.id')
            ->join('condominios as c', 'd.condominio_id', '=', 'c.id')
            ->join('tipos_documentos as t', 'd.tipo_id', '=', 't.id')
            ->get();

        foreach ($documentos as $i => $d) {
            $documentos[$i]->download = "public/arquivos/documentos/".md5($d->condominio_id)."/{$d->hash}.{$d->extensao}";
            $documentos[$i]->tipo = (object) ['nome'=> $d->tipo];
        }

        return response()->json($documentos);
    }

    public function listSimple(Request $request)
    {
        $documentos = DB::table('documentos as d')
            ->where('d.condominio_id', $request->get('condominio'));

        if($request->get('tipo')) {
            $tipo = strtolower($request->get('tipo'));
            $documentos->join('tipos_documentos as td', 'td.id', '=', 'd.tipo_id')
                ->where(DB::raw('lower(td.slug)'), $tipo);
        }

        $documentos = $documentos
            ->select('d.id', 'd.titulo')
            ->orderBy('d.titulo');

        return response()->json($documentos->get());
    }

    public function create(Request $request)
    {
        $this->validateFields($request);

        try {
            $doc = new Documento();
            $condominio = Condominio::find($request->get('condominio_id'));
            $notificarEmail = $condominio->isDocumentoNotificarPorEmail();

            DB::transaction(function () use ($request, &$doc, $notificarEmail) {
                $doc->titulo = $request->get('titulo');
                $doc->email_enviado = ($notificarEmail) ? 0 : 1;
                $doc->tipo_id = $request->get('tipo_id');
                $doc->condominio_id = $request->get('condominio_id');
                $doc->arquivo_id = $request->get('arquivo_id');

                if ($request->has('imagem_email')) {
                    $image = base64_decode($request->get('imagem_email'));
                    list($type, $image) = explode(';', $image);
                    list(, $image) = explode(',', $image);
                    $image = base64_decode($image);
                    $type = str_replace('data:', '', $type);
                    $now = (new \DateTime())->getTimestamp();
                    $extension = MimeTypes::getDefault()->getExtensions($type)[0];

                    $fullPath = 'arquivos/documentos/' . md5($doc->condominio_id) . "/email-{$now}.{$extension}";
                    file_put_contents($fullPath, $image);

                    $doc->imagem_email = $fullPath;
                }

                $doc->save();
            });

            return response()->json($doc, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function update($id, Request $request)
    {
        try {
            $entity = Documento::findOrFail($id);

            $titulo = $request->get('titulo');

            if ($titulo === '' || is_null($titulo)) {
                throw new \Exception('Título deve ser enviado e não pode ser vazio.');
            }

            $entity->titulo = $titulo;
            $entity->save();

            $retorno = ['error' => false];
        }
        catch(\Exception $e) {
            $retorno = ['error' => true];
        }

        return response()->json($retorno);
    }

    public function get($id)
    {
        $doc = Documento::find($id);
        $arquivo = Arquivo::find($doc->arquivo_id);

        return response()->json(['error' => false, 'arquivo' => 'documentos/' . md5($doc->condominio_id) . '/' . $arquivo->hash . '.' . $arquivo->extensao]);
    }

    public function delete($id)
    {
        $entity  = Documento::find($id);

        // excluir o arquivo do disco
        if(!is_null($entity->arquivo)) {
            $arquivo = 'arquivos/documentos/' . md5($entity->condominio_id) . '/' . $entity->arquivo->hash . '.' . $entity->arquivo->extensao;

            if(file_exists($arquivo)) {
                unlink($arquivo);
            }
        }

        // exclui todos os emails deste documento da fila de envio que estejam pendentes
        FilaEmails::where('object_id', $id)
            ->where('enviado', 0)
            ->delete();

        $entity->delete();

        return response()->json([], 204);
    }

    public function download($id, Request $request)
    {
        try {
            $entity = Documento::findOrFail($id);
            $arquivo = 'arquivos/documentos/' . md5($entity->condominio_id) . '/' . $entity->arquivo->hash . '.' . $entity->arquivo->extensao;

            return response()->download($arquivo);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 400);
        }
    }

    protected function validateFields(Request $request)
    {
        $request->validate( [
            'titulo' => 'required',
            'tipo_id' => 'required',
            'arquivo_id' => 'required',
            'condominio_id' => 'required',
        ]);
    }

    public function upload(Request $request)
    {
        try {
            $files = $request->file('files');

            if(is_null($files))
                throw new \Exception('Nenhum arquivo enviado');

            Documento::upload($files);

            return response()->json(['msg' => 'Arquivos importados com sucesso.']);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);

        }
    }
}
