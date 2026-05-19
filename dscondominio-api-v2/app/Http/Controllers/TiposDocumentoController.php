<?php

namespace App\Http\Controllers;

use App\Models\TipoDocumento;

class TiposDocumentoController extends Controller {


    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function index()
    {
        $tipos = TipoDocumento::where('ativo', 1)
            ->select('id', 'nome', 'slug')
            ->orderBy('nome', 'asc')
            ->get();

        return response()->json($tipos);
    }
}