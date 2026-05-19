<?php

namespace App\Http\Controllers;

use App\Models\Arquivo;
use Illuminate\Support\Facades\File;
use Illuminate\Http\Request;

class ArquivosController extends Controller {


    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function index()
    {
    }

    public function create(Request $request)
    {
        try {
            /**
             * @var Illuminate\Http\UploadedFile $upload
             */
            $upload = $request->file('files');
            $condominio = $request->get('condominio');

            if(!$condominio || is_null($condominio)) {
                throw new \Exception('Condomínio não informado.');
            }

            $data = new \DateTime();

            $nomeArquivo = md5($data->getTimestamp() . $upload->getClientOriginalName());

            $pasta = 'arquivos/documentos/' . md5($condominio);
            $size = $upload->getSize();
            $upload->move($pasta, $nomeArquivo . '.' . $upload->getClientOriginalExtension());

            $arquivo = new Arquivo;
            $arquivo->arquivo = $upload->getClientOriginalName();
            $arquivo->hash = $nomeArquivo;
            $arquivo->tamanho = $size;
            $arquivo->extensao = $upload->getClientOriginalExtension();
            $arquivo->save();

            return response()->json(['error' => false, 'arquivo' => $arquivo]);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function getHumanFilesize($size, $precision = 2) {
        static $units = array('B','kB','MB','GB','TB','PB','EB','ZB','YB');
        $step = 1024;
        $i = 0;
        while (($size / $step) > 0.9) {
            $size = $size / $step;
            $i++;
        }
        return round($size, $precision).$units[$i];
    }
}