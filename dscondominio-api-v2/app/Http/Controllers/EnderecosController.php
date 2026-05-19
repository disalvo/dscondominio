<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Endereco;
use Illuminate\Http\Request;

class EnderecosController extends Controller{


    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function get($id)
    {
        try {
            if(!$id)
                throw new \Exception('Endereço não encontrado.');

            $endereco = Endereco::find($id);

            if(isset($endereco->pais_id))
                $endereco->pais_id = $endereco->pais;

            if(isset($endereco->estado_id))
                $endereco->estado_id = $endereco->estado;

            if(isset($endereco->cidade_id))
                $endereco->cidade_id = $endereco->cidade;

            return response()->json($endereco);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }
}