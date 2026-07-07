angular.module('app')
    .controller('LoginExternoController', LoginExternoController);

LoginExternoController.$injector = ['$state', '$stateParams', '$scope', 'AuthService', 'toaster', 'config', 'blockUI', '$http'];

function LoginExternoController($state, $stateParams, $scope, AuthService, toaster, config, blockUI, $http) {

    init();

    function init() {
        blockUI.start('Autenticando...');

        AuthService.Logged($stateParams.authKey).then(function (r) {
            blockUI.stop();

            if (r.error) {
                toaster.pop('error', "Erro!", "Dados inválidos.");
                $state.go('appSimple.login');
            }

            AuthService.setCredentials(r);
            $state.go('app.main');
        });
    }
}