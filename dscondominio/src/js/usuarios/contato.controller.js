angular.module('app')
    .controller('ContatoController', ContatoController);

ContatoController.$injector = ['$window', '$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'credenciais', 'AuthService'];

function ContatoController($window, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, credenciais, AuthService) {

    $scope.fechar = fechar;
    $scope.enviar = enviar;

    $scope.modalTitle = "Fale com o síndico";
    $scope.contato = {};

    function enviar() {

        $scope.enviando = true;
        blockUI.start('Enviando mensagem...');

        let promise = {};

        promise = UsuariosService.Contato($scope.contato);

        promise
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('success', $scope.modalTitle, 'Mensagem enviada com sucesso, aguarde retorno no seu email.');
                        fechar();
                    }, 0);
                },
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('error', $scope.modalTitle, r.data.msg);
                    }, 0);
                }
            );
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }

}