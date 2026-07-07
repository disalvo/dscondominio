<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

class Ocorrencia extends Model
{
    const TIPO_OCORRENCIA = 'ocorrencia';
    const TIPO_CORRESPONDENCIA = 'correspondencia';

    const STATUS_ABERTA = 'aberta';
    const STATUS_RESOLVIDA = 'resolvida';
    const STATUS_AGUARDANDO_ORCAMENTO = 'aguardando_orcamento';
    const STATUS_EM_EXECUCAO = 'execucao';
    const STATUS_EM_ANALISE = 'analise';

    protected $table = 'ocorrencias';

    protected $fillable = [
        'id',
        'data',
        'titulo',
        'descricao',
        'status',
        'publica',
        'usuario_id',
        'condominio_id'
    ];

    protected $casts = [
        'data' => 'datetime:d/m/Y'
    ];

    protected $appends = [
        'statusStr'
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id', 'id');
    }

    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id', 'id');
    }

    public function isPublica(): bool
    {
        return $this->publica === 1;
    }

    public function isResolvida(): bool
    {
        return $this->status === 'resolvida';
    }

    public function getStatusStrAttribute($value)
    {
        return self::getStatusLabel($this->status);
    }

    public static function getStatusLabel($status)
    {
        switch ($status) {
            case self::STATUS_RESOLVIDA:
                $label = 'RESOLVIDA';
                break;
            case self::STATUS_AGUARDANDO_ORCAMENTO:
                $label = 'AGUARDANDO ORÇAMENTO';
                break;
            case self::STATUS_EM_EXECUCAO:
                $label = 'EM EXECUÇÃO';
                break;
            case self::STATUS_EM_ANALISE:
                $label = 'EM ANÁLISE';
                break;
                break;
            default:
                $label = 'ABERTA';
                break;
        }
        return $label;
    }

    public static function getTipoLabel($status)
    {
        switch ($status) {
            case self::TIPO_CORRESPONDENCIA:
                $label = 'CORRESPONDÊNCIA';
                break;
            default:
                $label = 'OCORRÊNCIA';
                break;
        }
        return $label;
    }

    public static function getOcorrenciasMorador(Usuario $usuario)
    {
        $ocorrencias = DB::table((new Ocorrencia)->getTable(), 'o')
            ->select(
                DB::raw('DATE_FORMAT(o.data, "%d/%m/%Y") as data'),
                'o.codigo',
                'o.titulo',
                'o.tipo',
                'u.nome as morador',
                'u.unidade',
                'u.bloco',
                'c.nome as condominio',
                'o.status'
            )
            ->join('usuarios as u', 'u.id', '=', 'o.usuario_id')
            ->join('condominios as c', 'c.id', '=', 'o.condominio_id')
            ->where('o.condominio_id', $usuario->condominio_id)
            ->where(function(Builder $query) use($usuario) {
                $query->where('o.publica', 1)
                    ->orWhere('o.usuario_id', $usuario->id);
            })
            ->orderBy('o.data', 'desc')
            ->get();
        return self::formatarListagemMorador($ocorrencias);
    }

    public static function getOcorrenciasAdmin(array $condominios, $tipo = null, string $search = null)
    {
        $ocorrencias = DB::table((new Ocorrencia)->getTable(), 'o')
            ->select(
                DB::raw('DATE_FORMAT(o.data, "%d/%m/%Y") as data'),
                'o.codigo',
                'o.titulo',
                'o.tipo',
                'u.nome as morador',
                'u.unidade',
                'u.bloco',
                'c.nome as condominio',
                'o.status'
            )
            ->join('usuarios as u', 'u.id', '=', 'o.usuario_id')
            ->join('condominios as c', 'c.id', '=', 'o.condominio_id')
            ->whereIn('o.condominio_id', $condominios)
            ->orderBy('o.id', 'desc');

            if ($tipo) {
                $ocorrencias->where('o.tipo', $tipo);
            }

            if ($search) {
                $ocorrencias->where(function(Builder $query) use($search) {
                    $query->where('o.titulo', 'like', "%{$search}%")
                        ->orWhere('o.codigo', 'like', "%{$search}%")
                        ->orWhere('u.unidade', 'like', "%{$search}%");
                });
            }

            $ocorrencias = $ocorrencias->get();
        return self::formatarListagemMorador($ocorrencias);
    }

    public static function gerarCodigo(Ocorrencia $entity): string
    {
        return "{$entity->condominio->codigo_erp}-{$entity->id}";
    }

    public static function moradorPodeVisualizar(Ocorrencia $ocorrencia, Usuario $usuario)
    {
        return (
            $ocorrencia->isPublica()
            || (int) $ocorrencia->usuario_id === (int) $usuario->id
        );
    }

    public static function podeAlterarParaResolvido(Ocorrencia $ocorrencia, Usuario $usuario)
    {
        if ($ocorrencia->isResolvida()) {
            return false;
        }

        if ($usuario->isMorador() && $ocorrencia->usuario_id !== $usuario->id) {
            return false;
        }

        return true;
    }

    public static function formatarListagemMorador($ocorrencias)
    {
        $result = [];

        foreach($ocorrencias as $o) {
            $o->statusStr = self::getStatusLabel($o->status);
            $o->tipoStr = self::getTipoLabel($o->tipo);
            $result[] = $o;
        }

        return $result;
    }

    public static function formatarListagemAdmin($ocorrencias)
    {
        $result = [];

        foreach($ocorrencias as $o) {
            $o['statusStr'] = self::getStatusLabel($o['status']);
            $result[] = $o;
        }

        return $result;
    }

    public static function getMorador(Ocorrencia $o)
    {
        $usuario = $o->usuario;
        $morador = $usuario->nome;

        if($usuario->bloco !== null || $usuario->bloco !== '0') {
            $morador .= ' / Bloco: '.$usuario->bloco;
        }

        if($usuario->unidade !== null) {
             $morador .= ' / Unidade: '.$usuario->unidade;
        }

        return $morador;
    }

    public static function createFromCorrespondencia(array $formData, Condominio $condominio)
    {
        $data = \DateTime::createFromFormat('d/m/Y', $formData['data'])->setTime(0, 0);

        $e = new Ocorrencia();
        $e->tipo = self::TIPO_CORRESPONDENCIA;
        $e->titulo = "{$condominio->nome} - Notificação de correspondência";
        $e->status = self::STATUS_RESOLVIDA;
        $e->data = $data;
        $e->descricao = $formData['descricao'];
        $e->publica = 0;
        $e->codigo = 'temp';
        $e->condominio_id = $condominio->id;
        $e->usuario_id = $formData['unidade'];
        return $e;
    }

    public static function createFromOcorrencia(array $formData, Condominio $condominio)
    {
        $data = \DateTime::createFromFormat('d/m/Y', $formData['data'])->setTime(0, 0);

        $e = new Ocorrencia();
        $e->titulo = $formData['titulo'];
        $e->status = $formData['status'];
        $e->data = $data;
        $e->descricao = $formData['descricao'];
        $e->publica = ($formData['publica'] === true) ? 1 : 0;
        $e->codigo = 'temp';
        $e->condominio_id = $condominio->id;
        return $e;
    }

}