angular.module('app')
    .controller('UsuarioInfoController', UsuarioInfoController);

UsuarioInfoController.$injector = ['$window', '$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'credenciais', 'AuthService'];

function UsuarioInfoController($window, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, credenciais, AuthService) {

    $scope.fechar = fechar;
    $scope.salvar = salvar;
    $scope.salvarNotificacoes = salvarNotificacoes;
    $scope.onChangeUnidade = onChangeUnidade;

    $scope.modalTitle = credenciais.nome;
    $scope.user = {};
    $scope.unidades = JSON.parse($cookies.get('unidadesDisponiveis'));

    let toasterTitle = 'Alteração de senha';

    init()

    function init() {
        blockUI.start('Carregando...');

        UsuariosService.Get(credenciais.id)
            .then(function (r) {
                $scope.user = r;
                blockUI.stop();
            });
    }

    function salvar() {

        if ($scope.user.novaSenha !== $scope.user.senhaConfirmacao) {
            toaster.pop('error', toasterTitle, 'As senhas informadas não coincidem.');
            return false;
        }

        $scope.enviando = true;
        blockUI.start('Alterando senha...');

        let promise = {};

        promise = UsuariosService.AlterarSenha($scope.user);

        promise
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('success', toasterTitle, 'Senha alterada com sucesso.');
                        fechar();
                    }, 0);
                },
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('error', toasterTitle, r.data.msg);
                    }, 0);
                }
            );
    }

    function salvarNotificacoes() {
        blockUI.start('Alterando senha...');

        const data = {
            email_boletos: $scope.user.email_boletos,
            email_documentos: $scope.user.email_boletos,
            email_reservas: $scope.user.email_reservas
        }

        const promise = UsuariosService.UpdateNotificacoes($scope.user.id, data);
        promise
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.pop('success', toasterTitle, 'Notificações alteradas com sucesso.');
                        fechar();
                    }, 0);
                },
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.pop('error', toasterTitle, r.data.msg);
                    }, 0);
                }
            );
    }

    function onChangeUnidade() {
        blockUI.start('Alterando a unidade...');

        UsuariosService
            .TrocarUnidade({unidade: $scope.unidade})
            .then(
                function (r) {
                    AuthService.setCredentials(r);
                    $window.location.reload();
                },
                function (r) {}
            );
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }

}