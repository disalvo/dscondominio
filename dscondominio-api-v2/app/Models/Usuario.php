<?php

namespace App\Models;

use App\Http\Mail\Mail;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Auth\Authenticatable as AuthenticableTrait;
use App\Models\SindicoCondominios as SindicoCondominios;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\View;

class Usuario extends BaseModel implements Authenticatable
{
    use AuthenticableTrait, SoftDeletes;

    const PERFIL_ADMINISTRADOR = 'A';
    const PERFIL_MORADOR = 'M';
    const PERFIL_SINDICO = 'S';
    const PERFIL_ZELADOR = 'Z';
    const PERFIL_PORTARIA = 'P';

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'nome',
        'email',
        'email_adicional',
        'senha',
        'cpf_cnpj',
        'api_token',
        'api_token_validade',
        'condominio_id',
        'perfil',
        'bloco',
        'unidade',
        'atualizacao_cadastral',
        'email_boletos',
        'email_reservas',
        'email_documentos',
        'password_reset_token',
        'password_reset_expires_at',
        'password_reset_requested_at',
        'login_blocked',
        'tema',
    ];

    protected $appends = [
        'perfilStr',
    ];

    protected $casts = [
        'atualizacao_cadastral' => 'array',
        'login_blocked' => 'boolean',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id', 'id');
    }

    function getPerfilStrAttribute($value)
    {
        switch ($this->perfil) {
            case 'M':
                $perfil = 'Morador';
                break;
            case 'Z':
                $perfil = 'Zelador';
                break;
            case 'S':
                $perfil = 'Síndico';
                break;
            default:
                $perfil = 'Administrador';
                break;
        }

        return $perfil;
    }

    /**
     * Check user is admin
     *
     * @return bool
     */
    public function isAdmin(): bool
    {
        return $this->perfil === self::PERFIL_ADMINISTRADOR;
    }

    /**
     * Check user is morador
     *
     * @return bool
     */
    public function isMorador(): bool
    {
        return $this->perfil === self::PERFIL_MORADOR;
    }
    /**
     * Check user is zelador
     *
     * @return bool
     */
    public function isZelador(): bool
    {
        return $this->perfil === self::PERFIL_ZELADOR;
    }

    /**
     * Check user is portaria
     *
     * @return bool
     */
    public function isPortaria(): bool
    {
        return $this->perfil === self::PERFIL_PORTARIA;
    }

    /**
     * Check user is sindico
     *
     * @return bool
     */
    public function isSindico(): bool
    {
        return $this->perfil === self::PERFIL_SINDICO;
    }

    /**
     * @return bool
     */
    public function isEmailBoletos(): bool
    {
        return $this->email_boletos === '1';
    }

    /**
     * @return bool
     */
    public function isEmailDocumentos(): bool
    {
        return $this->email_documentos === '1';
    }

    /**
     * @return bool
     */
    public function isEmailReservas(): bool
    {
        return $this->email_reservas === '1';
    }

    public static function getCondominiosUsuarioToken($token)
    {
        $usuario = self::where('api_token', $token)->first();

        if (!$usuario) {
            return [];
        }

        return self::getCondominiosUsuarios($usuario->id);
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function getCondominiosUsuarios($usuarioId)
    {
        $usuario = self::find($usuarioId);

        if ($usuario->perfil === 'M') {
            return [$usuario->condominio_id];
        }

        $condominios = [];

        $entity = SindicoCondominios::where('usuario_id', $usuario->id)->get();

        foreach ($entity as $e) {
            $condominios[] = $e->condominio_id;
        }

        return $condominios;
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function getCondominiosByToken($token)
    {
        $result = DB::select('select condominio_id from v_condominio_usuario_logado where api_token = ?', [$token]);

        $condominios = [];

        foreach ($result as $e) {
            $condominios[] = $e->condominio_id;
        }

        return $condominios;
    }

    /**
     * @param $usuarioId
     * @return array|bool
     */
    public static function getUsuarioEmpresaByToken($token)
    {
        $result = DB::select('select empresa_id from v_condominio_usuario_logado where api_token = ? limit 1',
            [$token]);

        return array_key_exists(0, $result) ? (int)$result[0]->empresa_id : null;
    }

    public static function getCondominiosNomeByUsuario($usuarioId)
    {
        $condominios = [];

        $entity = SindicoCondominios::where('usuario_id', $usuarioId)->get();

        foreach ($entity as $e) {
            $condominios[] = [
                'id' => $e->condominio->id,
                'nome' => $e->condominio->nome
            ];
        }

        return $condominios;
    }

    public static function randomPassword()
    {
        $alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890@$';
        $pass = array(); //remember to declare $pass as an array
        $alphaLength = strlen($alphabet) - 1; //put the length -1 in cache
        for ($i = 0; $i < 8; $i++) {
            $n = rand(0, $alphaLength);
            $pass[] = $alphabet[$n];
        }
        return implode($pass);
    }

    public static function insertOrUpdate(array $rows)
    {
        $table = DB::getTablePrefix() . with(new self)->getTable();

        $first = reset($rows);

        $columns = implode(',',
            array_map(function ($value) {
                /*return "$value";*/
                return ($value !== '' && $value !== null) ? '"'.str_replace('"', '""', $value).'"' : 'null';
            }, array_keys($first))
        );

        $values = implode( ',', array_map( function( $row ) {
                return '('.implode( ',',
                        array_map( function( $value ) { return \DB::connection()->getPdo()->quote($value); } , $row )
                    ).')';
            } , $rows )
        );

        $updates = implode(',',
            array_map(function ($value) {
                return "$value = VALUES($value)";
            }, array_keys($first))
        );

        $sql = "INSERT INTO {$table}({$columns}) VALUES {$values} ON DUPLICATE KEY UPDATE {$updates}";

        return $sql;
    }

    public static function preImportarArquivoTemplate($upload)
    {
        $upload->move(base_path() . '/public', $upload->getClientOriginalName());

        $extensao = $upload->getClientOriginalExtension();

        $reader = \PhpOffice\PhpSpreadsheet\IOFactory::createReader(ucfirst($extensao));
        $reader->setReadDataOnly(true);

        $spreadsheet = $reader->load(base_path() . '/public/' . $upload->getClientOriginalName());
        $spreadsheet = $spreadsheet->getActiveSheet();

        $highestRow = $spreadsheet->getHighestRow();
        // Buscando somente os dados que necessitamos, evitando pegar outras colunas desnecessárias
        $dados = $spreadsheet->rangeToArray("A2:F$highestRow", null, true, false, false);
        // Filtrando as linhas em branco
        $dados = array_filter($dados, function ($d) {
            return !empty($d[0]);
        });

        $usuarios = [];

        foreach ($dados as $i => $d) {
            if ($d[2] !== '' && $d[3] !== '') {
                $email = explode(';', $d[1]);

                $usuarios[] = [
                    'id' => $i + 1,
                    'bloco' => trim($d[2]),
                    'unidade' => trim($d[3]),
                    'email' => $email[0],
                    'nome' => $d[0],
                    'cpfCnpj' => $d[4],
                    'senha' => $d[5]
                ];
            }
        }

        return $usuarios;
    }

    public static function preImportarArquivoAdcwin($upload)
    {
        $usuarios = [];

        // Usage
        foreach (self::readFileTxt($upload->getPathname()) as $i => $line) {
            $line = utf8_encode($line);
            $nome = trim(substr($line, 19, 50));
            //$bloco = substr($line, 4, 2);
            //$unidade = substr($line, 6, 3);
            $unidade = substr($line, 4, 5);
            $cpfCnpj = trim(substr($line, 70, 19));
            $email = trim(substr($line, 89, 80));

            $responsavel = trim(substr($line, 169, 50));
            $cpfCnpjResp = trim(substr($line, 220, 19));
            $emailResp = trim(substr($line, 239, 80));

            $email = array_unique(array_filter(explode(';', $email), 'strlen'));
            $emailResp = array_unique(array_filter(explode(';', $emailResp), 'strlen'));

            /*
             * Checando se o email começa com número, problema do Adwin,
             * por conta do problema no campo CNPJ
             */
            foreach ($email as $e) {
                if (is_numeric($e[0])) {
                    $e = trim(substr($e, 1));
                }

                $usuarios[] = [
                    'id' => rand(1, 999999),
                    'bloco' => '',
                    'unidade' => $unidade,
                    'nome' => $nome,
                    'cpfCnpj' => $cpfCnpj,
                    'email' => $e,
                    'senha' => 123456
                ];
            }

            foreach ($emailResp as $e) {
                if (is_numeric($e[0])) {
                    $e = trim(substr($e, 1));
                }

                $usuarios[] = [
                    'id' => rand(1, 999999),
                    'bloco' => '',
                    'unidade' => $unidade,
                    'nome' => !empty($responsavel) ? $responsavel : $nome,
                    'cpfCnpj' => $cpfCnpjResp,
                    'email' => $e,
                    'senha' => 123456
                ];
            }
        }

        return $usuarios;
    }

    public function formatCnpjCpf($value)
    {
        $cnpj_cpf = preg_replace("/\D/", '', $value);

        if (strlen($cnpj_cpf) === 11) {
            return preg_replace("/(\d{3})(\d{3})(\d{3})(\d{2})/", "\$1.\$2.\$3-\$4", $cnpj_cpf);
        }

        return preg_replace("/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/", "\$1.\$2.\$3/\$4-\$5", $cnpj_cpf);
    }

    public static function getMultiplosCondominioParaLogin(Usuario $usuario)
    {
        if ($usuario->perfil === 'A') {
            return 'ADMINISTRADOR';
        }

        $condominio = mb_strtoupper($usuario->condominio->nome);
        $condominio = trim(str_replace([
            'CONDOMINIO DOS EDIFICIOS',
            'CONDOMÍNIO DOS EDIFÍCIOS',
            'CONDOMÍNIO',
            'CONDOMINIO',
            'EDIFÍCIO',
            'EDIFICIO',
        ], '', $condominio));

        return trim($condominio .
            ($usuario->bloco ? " - BL {$usuario->bloco}" : '') .
            ($usuario->unidade ? " - UNID {$usuario->unidade}" : ''));
    }

    public static function getMultiplosCondominio(Usuario $usuario, $unidadeLogada = null)
    {
        $usuarios = Usuario::where('email', $usuario->email);

        if (!is_null($unidadeLogada)) {
            $usuarios = $usuarios->where('id', '!=', $unidadeLogada);
        }

        $usuarios = $usuarios->orderBy('bloco', 'asc')
            ->orderBy('unidade', 'asc')
            ->get();

        $unidades = [];

        foreach ($usuarios as $u) {
            if (!Hash::check($u->senha, $usuario->senha))
                continue;

            $unidades[] = [
                'id' => $u->id,
                'unidade' => self::getMultiplosCondominioParaLogin($u)
            ];
        }

        return $unidades;
    }

    public static function getUsuarioReturn(Usuario $usuario)
    {
        return [
            'id' => $usuario->id,
            'api_token' => $usuario->api_token,
            'nome' => $usuario->nome,
            'email' => $usuario->email,
            'perfil' => $usuario->perfil,
            'condominio_id' => $usuario->condominio_id,
            'condominio_nome' => (!is_null($usuario->condominio)) ? $usuario->condominio->nome : null,
            'unidadeStr' => Usuario::getMultiplosCondominioParaLogin($usuario),
            'unidadesDisponiveis' => self::getMultiplosCondominio($usuario, $usuario->id)
        ];
    }

    public static function getUnidades ($condominioId)
    {
        $usuarios = self::where('condominio_id', $condominioId)
            ->where('perfil', 'M')
            ->whereNotNull('unidade')
            ->whereNull('deleted_at')
            ->orderBy('unidade', 'asc')
            ->orderBy('nome', 'asc')
            ->get();

        $unidades = [];

        $usuarios->each(function ($usuario) use (&$unidades) {
            return $unidades[$usuario->id] = [
                'id'        => $usuario->id,
                'unidade'   => "UNID {$usuario->unidade} - {$usuario->nome}"
            ];
        });

        return array_values($unidades);
    }

    public static function getUnidadesParaReservas ($condominioId)
    {
        $usuarios = self::where('condominio_id', $condominioId)
            ->where('perfil', 'M')
            ->whereNotNull('unidade')
            ->whereNull('deleted_at')
            ->orderBy('unidade', 'asc')
            ->orderBy('nome', 'asc')
            ->get();

        $unidades = [];

        $usuarios->each(function ($usuario) use (&$unidades) {
            return $unidades[] = [
                'id'        => $usuario->id,
                'unidade'   => "UNID {$usuario->unidade} - {$usuario->nome} ({$usuario->email})"
            ];
        });

        return $unidades;
    }

    public static function getMoradoresByCondominio($condominioId)
    {
        $moradores = Usuario::where('condominio_id', $condominioId)
            ->whereIn('perfil', ['M', 'S'])
            ->select('email')
            ->pluck('email');

        return array_unique($moradores->toArray());
    }

    public static function getZeladorEmailsByCondominio($condominioId, $tipoNotificacao = null)
    {
        $zeladores = Usuario::where('condominio_id', $condominioId)
            ->where('perfil', 'Z')
            ->select('email')
            ->pluck('email');

        if ($tipoNotificacao !== null) {
            $zeladores = $zeladores->where("email_{$tipoNotificacao}", 1);
        }

        return array_unique($zeladores->toArray());
    }

    public static function getTotalUnidadesByCondominio($condominioId)
    {
        $sql = "select count(*) qtde from (
	                select u.bloco, u.unidade from usuarios u 
	                where u.condominio_id = ? and u.perfil = 'M' and u.deleted_at is null
	                group by u.bloco, u.unidade
                ) x";

        $result = DB::select($sql, [$condominioId]);

        return array_key_exists(0, $result) ? (int)$result[0]->qtde : null;
    }

    public static function enviarEmailAtualizacaoCadastral($condominioId, $usuario, $dados)
    {
        try {
            $emails = SindicoCondominios::getEmailsSindicos($condominioId);
            $condominio = Condominio::find($condominioId);

            if(empty($emails)) {
                throw new \Exception('Não existem responsáveis para serem notificados via email.');
            }

            $assunto = env("NOME_ADM") . " - {$condominio->nome} - Atualização cadastral";
            $assunto .= (!is_null($usuario->bloco) ? " - BL {$usuario->bloco}" : "");
            $assunto .= " - UNID. {$usuario->unidade}";

            $html = View::make('usuarios.atualizacao_cadastral', [
                'dados' => $dados,
                'usuario' => $usuario,
            ])->render();

            $data = [
                'emails'    => $emails,
                'assunto'   => $assunto,
                'html'      => $html,
                'channel'   => 'santel-atualizacao-cadastral',
            ];

            if(!Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function filterUserEmailsByNotificacao($users, $notificacao)
    {

    }
}
