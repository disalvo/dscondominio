<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\UsuariosController;
use App\Http\Controllers\BoletosController;
use App\Http\Controllers\EmailsController;
use App\Http\Controllers\EnquetesController;
use App\Http\Controllers\IntegracaoAdcwinController;
use App\Http\Controllers\DocumentosController;
use App\Http\Controllers\TiposDocumentoController;
use App\Http\Controllers\ArquivosController;
use App\Http\Controllers\RecursosController;
use App\Http\Controllers\ReservasController;
use App\Http\Controllers\RelatoriosController;
use App\Http\Controllers\OcorrenciasController;
use App\Http\Controllers\OcorrenciasAtualizacoesController;
use App\Http\Controllers\CondominiosController;
use App\Http\Controllers\DespesasController;
use App\Http\Controllers\CategoriasController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ClassificadosController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\PlanosController;
use App\Http\Controllers\AssinaturasController;
use App\Http\Controllers\PagamentosController;
use App\Http\Controllers\PushSubscriptionController;
use App\Http\Controllers\WebhookAsaasController;

Route::get('/', function () {
    return ['message' => 'OK'];
});

Route::prefix('v1')->group(function () {
    Route::get('login', function () {
        return response()->json(['error' => true, 'msg' => 'Unauthenticated.'], 401);
    })->name('login');
    Route::post('login', [UsuariosController::class, 'login']);
    Route::post('logout', [UsuariosController::class, 'logout']);
    Route::get('auth/logged', [UsuariosController::class, 'logged']);
    Route::post('auth/trocarSenha', [UsuariosController::class, 'trocarSenha']);

    Route::post('password/forgot', [PasswordResetController::class, 'forgot']);
    Route::post('password/reset', [PasswordResetController::class, 'reset']);

    Route::get('planos', [PlanosController::class, 'index']);

    Route::post('assinaturas/contratar', [AssinaturasController::class, 'contratar']);
    Route::post('assinaturas/cancelar', [AssinaturasController::class, 'cancelar']);
    Route::get('condominios/{id}/assinatura', [AssinaturasController::class, 'status']);

    Route::get('condominios/{id}/pagamentos', [PagamentosController::class, 'index']);

    Route::post('push/subscribe', [PushSubscriptionController::class, 'store']);

    Route::post('webhooks/asaas', [WebhookAsaasController::class, 'handle']);

    Route::post('auth/register-condominio', [RegisterController::class, 'registerCondominio']);
    Route::get('auth/invite-info/{token}', [RegisterController::class, 'inviteInfo']);
    Route::post('auth/register-morador', [RegisterController::class, 'registerMorador']);

    Route::get('boletos', [BoletosController::class, 'index']);
    Route::get('boletos/admListagem', [BoletosController::class, 'admListagem']);
    Route::put('boletos/{id}', [BoletosController::class, 'update']);
    Route::delete('boletos/{id}', [BoletosController::class, 'delete']);
    Route::get('boletos/porAno', [BoletosController::class, 'porAno']);

    Route::get('emails', [EmailsController::class, 'index']);
    Route::get('emails/{id}', [EmailsController::class, 'get']);
    Route::post('emails/test', [EmailsController::class, 'test']);
    Route::post('emails/webhookMailerSend', [EmailsController::class, 'webhookMailerSend']);
    Route::post('emails/webhookOracleEmailDelivery', [EmailsController::class, 'webhookOracleEmailDelivery']);

    Route::get('enquetes', [EnquetesController::class, 'index']);
    Route::get('enquetes/{id}', [EnquetesController::class, 'get']);
    Route::get('enquetes/resultados/{id}', [EnquetesController::class, 'resultados']);
    Route::post('enquetes', [EnquetesController::class, 'create']);
    Route::put('enquetes/{id}', [EnquetesController::class, 'update']);
    Route::put('enquetes/ativar/{id}', [EnquetesController::class, 'ativar']);
    Route::post('enquetes/votar', [EnquetesController::class, 'votar']);
    Route::delete('enquetes/{id}', [EnquetesController::class, 'delete']);
    Route::get('enquetes/relatorio/{id}', [EnquetesController::class, 'relatorio']);

    Route::post('IntegracaoAdcwin/boletos', [IntegracaoAdcwinController::class, 'boletos']);
    Route::post('IntegracaoAdcwin/extratoDiario', [IntegracaoAdcwinController::class, 'extratoDiario']);
    Route::post('IntegracaoAdcwin/balancete', [IntegracaoAdcwinController::class, 'balancete']);

    Route::get('documentos', [DocumentosController::class, 'index']);
    Route::get('documentos/listSimple', [DocumentosController::class, 'listSimple']);
    Route::get('documentos/{id}', [DocumentosController::class, 'get']);
    Route::post('documentos', [DocumentosController::class, 'create']);
    Route::post('documentos/upload', [DocumentosController::class, 'upload']);
    Route::put('documentos/{id}', [DocumentosController::class, 'update']);
    Route::delete('documentos/{id}', [DocumentosController::class, 'delete']);
    Route::get('documentos/download/{id}', [DocumentosController::class, 'download']);

    Route::get('tiposDocumentos', [TiposDocumentoController::class, 'index']);

    Route::post('arquivos', [ArquivosController::class, 'create']);

    Route::get('recursos', [RecursosController::class, 'index']);
    Route::get('recursos/{id}', [RecursosController::class, 'get']);
    Route::post('recursos', [RecursosController::class, 'create']);
    Route::put('recursos/{id}', [RecursosController::class, 'update']);
    Route::delete('recursos/{id}', [RecursosController::class, 'delete']);

    Route::get('reservas/listarAguardandoVistoria', [ReservasController::class, 'listarAguardandoVistoria']);
    Route::get('reservas/listarAdm', [ReservasController::class, 'listarAdm']);
    Route::get('reservas/buscarDatasIndisponiveis', [ReservasController::class, 'buscarDatasIndisponiveis']);
    Route::get('reservas/getUnidadesParaReservas', [ReservasController::class, 'getUnidadesParaReservas']);
    Route::get('reservas/setup', [ReservasController::class, 'setup']);
    Route::get('reservas', [ReservasController::class, 'index']);
    Route::get('reservas/{id}', [ReservasController::class, 'get']);
    Route::put('reservas/{id}', [ReservasController::class, 'update']);
    Route::post('reservas', [ReservasController::class, 'create']);
    Route::post('reservas/buscarReservasPendentes', [ReservasController::class, 'buscarReservasPendentes']);
    Route::post('reservas/buscarReservasMorador', [ReservasController::class, 'buscarReservasMorador']);
    Route::post('reservas/enviarMensagem', [ReservasController::class, 'enviarMensagem']);
    Route::post('reservas/enviarVistoria', [ReservasController::class, 'enviarVistoria']);

    Route::get('relatorios/reservas', [RelatoriosController::class, 'reservas']);
    Route::get('relatorios/reservasCalendario', [RelatoriosController::class, 'reservasCalendario']);
    Route::get('relatorios/downloadReservasCalendario', [RelatoriosController::class, 'downloadReservasCalendario']);
    Route::get('relatorios/despesas', [RelatoriosController::class, 'despesas']);

    Route::get('ocorrencias', [OcorrenciasController::class, 'index']);
    Route::get('ocorrencias/getStatus', [OcorrenciasController::class, 'getStatus']);
    Route::get('ocorrencias/getAnexos/{id}', [OcorrenciasController::class, 'getAnexos']);
    Route::post('ocorrencias/alterarStatus', [OcorrenciasController::class, 'alterarStatus']);
    Route::post('ocorrencias/upload', [OcorrenciasController::class, 'upload']);
    Route::post('ocorrencias', [OcorrenciasController::class, 'create']);
    Route::put('ocorrencias/{id}', [OcorrenciasController::class, 'update']);
    Route::delete('ocorrencias/{id}', [OcorrenciasController::class, 'delete']);
    Route::get('ocorrencias/getUnidades', [OcorrenciasController::class, 'getUnidades']);
    Route::get('ocorrencias/{codigo}', [OcorrenciasController::class, 'get']);

    Route::get('ocorrenciaAtualizacoes', [OcorrenciasAtualizacoesController::class, 'index']);
    Route::post('ocorrenciaAtualizacoes', [OcorrenciasAtualizacoesController::class, 'create']);
    Route::delete('ocorrenciaAtualizacoes/{id}', [OcorrenciasAtualizacoesController::class, 'delete']);

    Route::post('Usuarios', [UsuariosController::class, 'create']);
    Route::post('usuarios', [UsuariosController::class, 'create']);
    Route::get('Usuarios', [UsuariosController::class, 'get']);
    Route::get('usuario/{id}', [UsuariosController::class, 'show']);
    Route::get('usuarios', [UsuariosController::class, 'index']);
    Route::put('Usuarios/{id}', [UsuariosController::class, 'update']);
    Route::put('usuarios/{id}', [UsuariosController::class, 'update']);
    Route::put('usuarios/updateNotificacoes/{id}', [UsuariosController::class, 'updateNotificacoes']);
    Route::put('usuarios/alterarPerfil/{id}', [UsuariosController::class, 'alterarPerfil']);
    Route::put('usuarios/updateTema/{id}', [UsuariosController::class, 'updateTema']);
    Route::delete('usuarios/{id}', [UsuariosController::class, 'delete']);
    Route::post('Usuarios/EsqueciMinhaSenha', [UsuariosController::class, 'esqueciMinhaSenha']);
    Route::get('Usuarios/ValidarKeyResetSenha', [UsuariosController::class, 'validarKeyResetSenha']);
    Route::post('Usuarios/GerarNovaSenha', [UsuariosController::class, 'gerarNovaSenha']);
    Route::post('usuarios/preImportar', [UsuariosController::class, 'preImportar']);
    Route::post('usuarios/importar', [UsuariosController::class, 'importar']);
    Route::post('usuarios/trocarUnidade', [UsuariosController::class, 'trocarUnidade']);
    Route::post('usuarios/contato', [UsuariosController::class, 'contato']);
    Route::get('usuarios/getCondominiosUsuario', [UsuariosController::class, 'getCondominiosUsuario']);
    Route::get('usuarios/getCondominiosByEmpresaUsuario', [UsuariosController::class, 'getCondominiosByEmpresaUsuario']);
    Route::get('usuarios/gerarSenha/{senha}', [UsuariosController::class, 'gerarSenha']);
    Route::post('usuarios/atualizacaoCadastral', [UsuariosController::class, 'atualizacaoCadastral']);
    Route::get('usuarios/getAtualizacaoCadastral', [UsuariosController::class, 'getAtualizacaoCadastral']);

    Route::get('condominios', [CondominiosController::class, 'index']);
    Route::get('condominios/{id}', [CondominiosController::class, 'get']);
    Route::post('condominios', [CondominiosController::class, 'create']);
    Route::put('condominios/{id}', [CondominiosController::class, 'update']);
    Route::post('condominios/deleteEmMassa', [CondominiosController::class, 'deleteEmMassa']);
    Route::delete('condominios/{id}', [CondominiosController::class, 'delete']);
    Route::get('condominios/sindicosAdms/{id}', [CondominiosController::class, 'sindicosAdms']);
    Route::post('condominios/salvarSindicosAdms', [CondominiosController::class, 'salvarSindicosAdms']);
    Route::get('condominios/sindicosAdmsCadastrados/{id}', [CondominiosController::class, 'sindicosAdmsCadastrados']);

    Route::get('despesas', [DespesasController::class, 'index']);
    Route::get('despesas/{id}', [DespesasController::class, 'get']);
    Route::post('despesas', [DespesasController::class, 'create']);
    Route::post('despesas/deleteEmMassa', [DespesasController::class, 'deleteEmMassa']);
    Route::put('despesas/{id}', [DespesasController::class, 'update']);
    Route::delete('despesas/{id}', [DespesasController::class, 'delete']);
    Route::post('despesas/exportar', [DespesasController::class, 'exportar']);

    Route::get('categorias', [CategoriasController::class, 'typeahead']);
    Route::get('categorias/{id}', [CategoriasController::class, 'get']);
    Route::post('categorias', [CategoriasController::class, 'create']);
    Route::put('categorias/{id}', [CategoriasController::class, 'update']);
    Route::post('categorias/deleteEmMassa', [CategoriasController::class, 'deleteEmMassa']);
    Route::delete('categorias/{id}', [CategoriasController::class, 'delete']);

    Route::get('dashboard/relatorioMensalDespesas', [DashboardController::class, 'relatorioMensalDespesas']);
    Route::get('dashboard/relatorioMensalDespesasMorador', [DashboardController::class, 'relatorioMensalDespesasMorador']);
    Route::get('dashboard/reservasMorador', [DashboardController::class, 'reservasMorador']);
    Route::get('dashboard/boletosMorador', [DashboardController::class, 'boletosMorador']);
    Route::get('dashboard/enquetesMorador', [DashboardController::class, 'enquetesMorador']);
    Route::get('dashboard/zelador', [DashboardController::class, 'zelador']);

    Route::post('classificados', [ClassificadosController::class, 'create']);
    Route::get('classificados/categorias', [ClassificadosController::class, 'categorias']);
    Route::get('classificados', [ClassificadosController::class, 'index']);
    Route::get('classificados/meusAnuncios', [ClassificadosController::class, 'meusAnuncios']);
    Route::put('classificados/ativar/{id}', [ClassificadosController::class, 'ativar']);
});
