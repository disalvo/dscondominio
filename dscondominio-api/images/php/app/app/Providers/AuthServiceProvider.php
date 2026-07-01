<?php

namespace App\Providers;

use App\Models\Usuario;
use Illuminate\Support\ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Boot the authentication services for the application.
     *
     * @return void
     */
    public function boot()
    {
        $this->app['auth']->viaRequest('api', function ($request) {
            $authorizationKey = $request->header('Authorization-Key');

            if ($authorizationKey) {
                $data = new \DateTime();

                $usuario = Usuario::where('api_token', $authorizationKey)
                    ->where('api_token_validade', '>=', $data)
                    ->first();

                // atualizando a validade do token
                if($usuario) {
                    $data->modify('+'.env('API_TOKEN_VALIDADE').' minutes');
                    $usuario->api_token_validade = $data;
                    $usuario->save();
                }

                return $usuario;
            }

            return null;
        });
    }
}
