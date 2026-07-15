<?php

namespace App\Http\Controllers;

use App\Models\Plano;

class PlanosController extends Controller
{
    public function __construct()
    {
    }

    public function index()
    {
        $planos = Plano::where('ativo', true)->get();
        return response()->json(['error' => false, 'result' => $planos]);
    }
}
