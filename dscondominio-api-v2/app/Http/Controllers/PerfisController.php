<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Perfil;

class PerfisController extends Controller {


    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function index()
    {
        $perfis = Perfil::where('ativo', 1)->get();
        return response()->json($perfis);
    }
}