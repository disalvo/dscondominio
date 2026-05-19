<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;


class CategoriasController extends Controller {

    /**
     * CategoriasController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api');
    }

    /**
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function typeahead(Request $request)
    {
        try {
            $entity = Categoria::where('empresa_id', $this->empresaId);

            if (!is_null($request->get('nome')) && $request->get('nome') !== '*')
                $entity->where('nome', 'LIKE', '%' . $request->get('nome') . '%');

            $entity->orderBy('nome');

            return response()->json($entity->get());

        } catch (\Exception $e) {
            return response()->json([
                'erro' => $e->getMessage()
            ]);
        }
    }
    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function get($id)
    {
        try {
            $entity = (new \App\Models\Categoria)->find($id);
            return response()->json($entity);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    public function create(Request $request)
    {
        try {
            $entity = new Categoria();

            $entity->nome           = mb_strtoupper($request->get('nome'));
            $entity->valor          = $request->get('valor');
            $entity->empresa_id     = $this->empresaId;
            $entity->usuario_id     = $this->usuario->id;

            $entity->save();

            return response()->json($entity);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function update($id, Request $request)
    {
        try {
            $entity = (new \App\Models\Categoria)->find($id);

            $entity->nome   = mb_strtoupper($request->get('nome'));
            $entity->valor  = $request->get('valor');

            $entity->save();
            return response()->json($entity);
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     * @throws \Exception
     */
    public function delete($id)
    {
        try {
            $entity = (new \App\Models\Categoria)->find($id);
            $entity->delete();
            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }

    /**
     * @param $id
     * @return \Illuminate\Http\JsonResponse
     * @throws \Exception
     */
    public function deleteEmMassa(Request $request)
    {
        try {
            $categorias = $request->get('categorias');

            if (!is_array($categorias) || empty($categorias))
                throw new \Exception('Falta parâmetro [categorias]');

            foreach ($categorias as $id) {
                $entity = (new \App\Models\Categoria())->find((int) $id);

                if (!$entity)
                    throw new \Exception("Categoria não encontrada para o id {$id}");

                $entity->delete();
            }
            return response()->json();
        } catch (\Exception $e) {
            return response()->json($e->getMessage(), 500);
        }
    }
}