<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use App\Models\Usuario;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Auth::viaRequest('api', function (Request $request) {
            $authorizationKey = $request->header('Authorization-Key');

            if (!$authorizationKey) {
                $authorizationKey = $request->bearerToken();
            }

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
                    
                    return $usuario;
                }
            }

            return null;
        });
    }
}
