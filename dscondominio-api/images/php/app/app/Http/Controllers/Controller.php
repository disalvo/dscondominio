<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\Usuario;
use Laravel\Lumen\Routing\Controller as BaseController;
use Illuminate\Support\Facades\Request;

class Controller extends BaseController
{

    /**
     * @var null
     */
    protected $authorizationKey = null;

    /**
     * @var array|bool
     */
    protected $condominiosUsuario = [];

    /**
     * @var array|Usuario
     */
    protected $usuario = [];

    /**
     * @var null|integer
     */
    protected $empresaId = null;

    /**
     * Controller constructor.
     */
    public function __construct()
    {
        $this->authorizationKey     = Request::header('Authorization-Key');
        $this->condominiosUsuario   = Usuario::getCondominiosByToken($this->authorizationKey);
        $this->usuario              = Usuario::where('api_token', $this->authorizationKey)->first();
        $this->condominio           = (!empty($this->usuario) && $this->usuario->condominio) ? Condominio::find($this->usuario->condominio->id) : [];
        $this->empresaId            = Usuario::getUsuarioEmpresaByToken($this->authorizationKey);
    }

    public function getUsuario(): Usuario
    {
        return $this->usuario;
    }

    public function getCondominio()
    {
        return $this->condominio;
    }
}
