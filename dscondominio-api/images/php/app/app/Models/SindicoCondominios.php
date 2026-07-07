<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class SindicoCondominios extends Model
{
    protected $table = 'sindico_condominios';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'usuario_id',
        'condominio_id',
        'padrao',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class);
    }


    /**
     * @param $condominioId
     * @return array
     */
    public static function getEmailsSindicos($condominioId, $tipoNotificaco = null)
    {
        $query = DB::table('sindico_condominios')
            ->select('usuarios.email')
            ->join('usuarios', 'usuarios.id', '=', 'sindico_condominios.usuario_id')
            ->where('sindico_condominios.condominio_id', $condominioId);

        if ($tipoNotificaco !== null) {
            $query = $query->where("usuarios.email_{$tipoNotificaco}", 1);
        }

        $emails = [];

        foreach ($query->get() as $q) {
            $emails[] = $q->email;
        }

        return $emails;
    }

    public static function excluir($condominioId)
    {
        DB::statement('DELETE FROM sindico_condominios WHERE condominio_id = :condominioId',
            [
                'condominioId'  => $condominioId
            ]
        );
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function getCondominiosUsuarios($condominioId)
    {
        $usuarios = [];

        $entity = SindicoCondominios::where('condominio_id', $condominioId)->get();

        foreach($entity as $e) {
            $usuarios[] = $e->usuario_id;
        }

        return $usuarios;
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function getSindicoCondominios($condominioId)
    {
        $result = DB::select('SELECT * FROM V_USUARIOS_SINDICO_ADM WHERE CONDOMINIO_ID = ? OR CONDOMINIO_ID IS NULL ORDER BY NOME', [$condominioId]);

        $usuarios = [];

        foreach($result as $e) {
            $usuarios[] = [
                'id'    => $e->id,
                'nome'  => $e->nome,
            ];
        }

        return $usuarios;
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function sindicosAdmsCadastrados($condominioId)
    {
        $result = self::where('condominio_id', $condominioId)->select('usuario_id')->get();

        $usuarios = [];

        foreach($result as $e) {
            $usuarios[] = $e->usuario_id;
        }

        return $usuarios;
    }
}