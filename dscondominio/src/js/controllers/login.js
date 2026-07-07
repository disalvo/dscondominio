angular.module('app')
    .controller('LoginController', LoginController);

LoginController.$injector = ['$state','$scope', '$rootScope', 'AuthService', 'toaster', 'config'];

function LoginController($state, $scope, $rootScope, AuthService, toaster, config) {
    $scope.logar = logar;

    $scope.entrando = false;
    $scope.login = {};
    $scope.config = config;
    $scope.unidades = [];

    function logar() {
        if (!$scope.form.$invalid) {
            $scope.entrando = true;
            AuthService.Login($scope.login).then(function (r) {
                $scope.entrando = false;

                if (r.error) {
                    toaster.pop('error', "Erro!", "Dados inválidos.");
                    $scope.unidades = [];
                    return false;
                }

                if (angular.isDefined(r.unidades) && angular.isUndefined(r.email)) {
                    $scope.unidades = r.unidades;
                    toaster.pop('info', "Aviso", "Selecione a unidade que deseja efetuar o login.");
                    return false;
                }

                AuthService.setCredentials(r);
                $state.go('app.main');
            });
        } else {
            $scope.message = "Campos Email e Senha obrigatórios.";
        }
    }
}