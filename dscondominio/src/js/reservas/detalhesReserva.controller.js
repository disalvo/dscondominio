angular.module('app')
    .controller('DetalhesReservaController', DetalhesReservaController);

DetalhesReservaController.$injector = ['$scope', 'close', 'reservaId', 'ReservasService', 'blockUI', 'toaster'];

function DetalhesReservaController($scope, close, reservaId, ReservasService, blockUI, toaster) {

    $scope.reserva = {};
    $scope.isLoading = false;
    $scope.mensagem = "";

    $scope.enviarMensagem = enviarMensagem;
    $scope.close = function() {
        close(false, 500);
    };

    init(reservaId);

    function init(reservaId) {
        blockUI.start('Carregando...');
        $scope.isLoading = true;

        ReservasService.GetById(reservaId).then(function (r) {
            $scope.reserva = r;
            $scope.isLoading = false;
            blockUI.stop();
        });
    }

    function enviarMensagem() {
        if ($scope.mensagem === '') {
            toaster.error('Reservas', 'Favor, preencha o campo mensagem.');
            return false;
        }

        blockUI.start('Enviando mensagem...');

        let params = {
            reservaId: reservaId,
            mensagem: $scope.mensagem
        };

        ReservasService.EnviarMensagem(params).then(function () {
            blockUI.stop();
            toaster.success('Reservas', 'Mensagem enviada com sucesso.')
            $scope.mensagem = '';
        });
    }
}
