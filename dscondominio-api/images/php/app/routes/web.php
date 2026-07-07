<?php

/*
|--------------------------------------------------------------------------
| Application Routes
|--------------------------------------------------------------------------
|
| Here is where you can register all of the routes for an application.
| It is a breeze. Simply tell Lumen the URIs it should respond to
| and give it the Closure to call when that URI is requested.
|
*/

$router->get('/', function () use ($router) {
    return ['message' => 'OK',];
});

$router->group(['prefix' => 'api/v1'], function($router)
{
    $router->post('login','UsuariosController@login');
    $router->post('logout','UsuariosController@logout');
    $router->get('auth/logged','UsuariosController@logged');
    $router->post('auth/trocarSenha','UsuariosController@trocarSenha');

    $router->get('boletos', 'BoletosController@index');
    $router->get('boletos/admListagem', 'BoletosController@admListagem');
    $router->put('boletos/{id}', 'BoletosController@update');
    $router->delete('boletos/{id}', 'BoletosController@delete');
    $router->get('boletos/porAno', 'BoletosController@porAno');

    $router->get('emails', 'EmailsController@index');
    $router->get('emails/{id}', 'EmailsController@get');
    $router->post('emails/test', 'EmailsController@test');
    $router->post('emails/webhookMailerSend', 'EmailsController@webhookMailerSend');
    $router->post('emails/webhookOracleEmailDelivery', 'EmailsController@webhookOracleEmailDelivery');

    $router->get('enquetes', 'EnquetesController@index');
    $router->get('enquetes/{id}', 'EnquetesController@get');
    $router->get('enquetes/resultados/{id}', 'EnquetesController@resultados');
    $router->post('enquetes', 'EnquetesController@create');
    $router->put('enquetes/{id}', 'EnquetesController@update');
    $router->put('enquetes/ativar/{id}', 'EnquetesController@ativar');
    $router->post('enquetes/votar', 'EnquetesController@votar');
    $router->delete('enquetes/{id}', 'EnquetesController@delete');
    $router->get('enquetes/relatorio/{id}', 'EnquetesController@relatorio');

    $router->post('IntegracaoAdcwin/boletos', ['middleware' => [/*'role:integrador'*/], 'uses' => 'IntegracaoAdcwinController@boletos']);
    $router->post('IntegracaoAdcwin/extratoDiario', ['middleware' => [/*'role:integrador'*/], 'uses' => 'IntegracaoAdcwinController@extratoDiario']);
    $router->post('IntegracaoAdcwin/balancete', ['middleware' => [/*'role:integrador'*/], 'uses' => 'IntegracaoAdcwinController@balancete']);

    $router->get('documentos', 'DocumentosController@index');
    $router->get('documentos/listSimple', 'DocumentosController@listSimple');
    $router->get('documentos/{id}', 'DocumentosController@get');
    $router->post('documentos', 'DocumentosController@create');
    $router->post('documentos/upload', 'DocumentosController@upload');
    $router->put('documentos/{id}', 'DocumentosController@update');
    $router->delete('documentos/{id}', 'DocumentosController@delete');
    $router->get('documentos/download/{id}', 'DocumentosController@download');

    $router->get('tiposDocumentos', 'TiposDocumentoController@index');

    $router->post('arquivos','ArquivosController@create');
    $router->get('arquivos/comprimirPdf','ArquivosController@comprimirPdf');

    $router->get('recursos', 'RecursosController@index');
    $router->get('recursos/{id}', 'RecursosController@get');
    $router->post('recursos', 'RecursosController@create');
    $router->put('recursos/{id}', 'RecursosController@update');
    $router->delete('recursos/{id}', 'RecursosController@delete');

    $router->get('reservas/listarAguardandoVistoria', 'ReservasController@listarAguardandoVistoria');
    $router->get('reservas/listarAdm', 'ReservasController@listarAdm');
    $router->get('reservas/buscarDatasIndisponiveis', 'ReservasController@buscarDatasIndisponiveis');
    $router->get('reservas/getUnidadesParaReservas', 'ReservasController@getUnidadesParaReservas');
    $router->get('reservas/setup', 'ReservasController@setup');
    $router->get('reservas', 'ReservasController@index');
    $router->get('reservas/{id}', 'ReservasController@get');
    $router->put('reservas/{id}', 'ReservasController@update');
    $router->post('reservas', 'ReservasController@create');
    $router->post('reservas/buscarReservasPendentes', 'ReservasController@buscarReservasPendentes');
    $router->post('reservas/buscarReservasMorador', 'ReservasController@buscarReservasMorador');
    $router->post('reservas/enviarMensagem', 'ReservasController@enviarMensagem');
    $router->post('reservas/enviarVistoria', 'ReservasController@enviarVistoria');

    $router->get('relatorios/reservas', 'RelatoriosController@reservas');
    $router->get('relatorios/reservasCalendario', 'RelatoriosController@reservasCalendario');
    $router->get('relatorios/downloadReservasCalendario', 'RelatoriosController@downloadReservasCalendario');
    $router->get('relatorios/despesas', 'RelatoriosController@despesas');

    $router->get('ocorrencias', 'OcorrenciasController@index');
    $router->get('ocorrencias/getStatus', 'OcorrenciasController@getStatus');
    $router->get('ocorrencias/getAnexos/{id}', 'OcorrenciasController@getAnexos');
    $router->post('ocorrencias/alterarStatus', 'OcorrenciasController@alterarStatus');
    $router->post('ocorrencias/upload', 'OcorrenciasController@upload');
    $router->post('ocorrencias', 'OcorrenciasController@create');
    $router->put('ocorrencias/{id}', 'OcorrenciasController@update');
    $router->delete('ocorrencias/{id}', 'OcorrenciasController@delete');
    $router->get('ocorrencias/getUnidades', 'OcorrenciasController@getUnidades');
    $router->get('ocorrencias/{codigo}', 'OcorrenciasController@get');

    $router->get('ocorrenciaAtualizacoes', 'OcorrenciasAtualizacoesController@index');
    $router->post('ocorrenciaAtualizacoes', 'OcorrenciasAtualizacoesController@create');
    $router->delete('ocorrenciaAtualizacoes/{id}', 'OcorrenciasAtualizacoesController@delete');

    $router->post('Usuarios','UsuariosController@create');
    $router->post('usuarios','UsuariosController@create');
    $router->get('Usuarios','UsuariosController@get');
    $router->get('usuario/{id}','UsuariosController@show');
    $router->get('usuarios','UsuariosController@index');
    $router->put('Usuarios/{id}','UsuariosController@update');
    $router->put('usuarios/{id}','UsuariosController@update');
    $router->put('usuarios/updateNotificacoes/{id}','UsuariosController@updateNotificacoes');
    $router->put('usuarios/alterarPerfil/{id}','UsuariosController@alterarPerfil');
    $router->delete('usuarios/{id}', 'UsuariosController@delete');
    $router->post('Usuarios/EsqueciMinhaSenha','UsuariosController@esqueciMinhaSenha');
    $router->get('Usuarios/ValidarKeyResetSenha','UsuariosController@validarKeyResetSenha');
    $router->post('Usuarios/GerarNovaSenha','UsuariosController@gerarNovaSenha');
    $router->post('usuarios/preImportar','UsuariosController@preImportar');
    $router->post('usuarios/importar','UsuariosController@importar');
    $router->post('usuarios/trocarUnidade','UsuariosController@trocarUnidade');
    $router->post('usuarios/contato','UsuariosController@contato');
    $router->get('usuarios/getCondominiosUsuario','UsuariosController@getCondominiosUsuario');
    $router->get('usuarios/getCondominiosByEmpresaUsuario','UsuariosController@getCondominiosByEmpresaUsuario');
    $router->get('usuarios/gerarSenha/{senha}','UsuariosController@gerarSenha');
    $router->post('usuarios/atualizacaoCadastral','UsuariosController@atualizacaoCadastral');
    $router->get('usuarios/getAtualizacaoCadastral','UsuariosController@getAtualizacaoCadastral');

    $router->get('condominios', 'CondominiosController@index');
    $router->get('condominios/{id}', 'CondominiosController@get');
    $router->post('condominios', 'CondominiosController@create');
    $router->put('condominios/{id}', 'CondominiosController@update');
    $router->post('condominios/deleteEmMassa', 'CondominiosController@deleteEmMassa');
    $router->delete('condominios/{id}', 'CondominiosController@delete');
    $router->get('condominios/sindicosAdms/{id}', 'CondominiosController@sindicosAdms');
    $router->post('condominios/salvarSindicosAdms', 'CondominiosController@salvarSindicosAdms');
    $router->get('condominios/sindicosAdmsCadastrados/{id}', 'CondominiosController@sindicosAdmsCadastrados');

    $router->get('despesas', 'DespesasController@index');
    $router->get('despesas/{id}', 'DespesasController@get');
    $router->post('despesas', 'DespesasController@create');
    $router->post('despesas/deleteEmMassa', 'DespesasController@deleteEmMassa');
    $router->put('despesas/{id}', 'DespesasController@update');
    $router->delete('despesas/{id}', 'DespesasController@delete');
    $router->post('despesas/exportar', 'DespesasController@exportar');

    $router->get('categorias', 'CategoriasController@typeahead');
    $router->get('categorias/{id}', 'CategoriasController@get');
    $router->post('categorias', 'CategoriasController@create');
    $router->put('categorias/{id}', 'CategoriasController@update');
    $router->post('categorias/deleteEmMassa', 'CategoriasController@deleteEmMassa');
    $router->delete('categorias/{id}', 'CategoriasController@delete');

    $router->get('dashboard/relatorioMensalDespesas', 'DashboardController@relatorioMensalDespesas');
    $router->get('dashboard/relatorioMensalDespesasMorador', 'DashboardController@relatorioMensalDespesasMorador');
    $router->get('dashboard/reservasMorador', 'DashboardController@reservasMorador');
    $router->get('dashboard/boletosMorador', 'DashboardController@boletosMorador');
    $router->get('dashboard/enquetesMorador', 'DashboardController@enquetesMorador');
    $router->get('dashboard/zelador', 'DashboardController@zelador');

    $router->post('classificados', 'ClassificadosController@create');
    $router->get('classificados/categorias', 'ClassificadosController@categorias');
    $router->get('classificados', 'ClassificadosController@index');
    $router->get('classificados/meusAnuncios', 'ClassificadosController@meusAnuncios');
    $router->put('classificados/ativar/{id}', 'ClassificadosController@ativar');
});
