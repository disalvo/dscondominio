angular.module('app')
    .controller('MeuPerfilController', MeuPerfilController);

MeuPerfilController.$injector = ['$rootScope', '$window', '$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'AuthService'];

function MeuPerfilController($rootScope, $window, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, AuthService) {

    $scope.salvar = salvar;
    $scope.salvarNotificacoes = salvarNotificacoes;
    $scope.onChangeUnidade = onChangeUnidade;

    $scope.user = {};
    $scope.unidades = JSON.parse($cookies.get('unidadesDisponiveis'));

    let toasterTitle = 'Alteração de senha';

    init()

    function init() {
        blockUI.start('Carregando...');

        UsuariosService.Get($rootScope.credenciais.id)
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
}
