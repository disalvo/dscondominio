angular.module('app')
    .controller('CancelarReservaController', CancelarReservaController);

CancelarReservaController.$injector = ['$scope', 'close', 'reservaId', 'ReservasService', 'blockUI', 'toaster', '$cookies'];

function CancelarReservaController($scope, close, reservaId, ReservasService, blockUI, toaster, $cookies) {

    $scope.motivoCancelamento = '';

    $scope.ok = function() {
        cancelarReserva(reservaId);
    };

    $scope.close = function() {
        close(false, 500);
    };

    function cancelarReserva(reservaId) {
        blockUI.start('Cancelando reserva...');
        let params = {
            status: 'R',
            data_cancelamento: moment().format('YYYY-MM-DD'),
            responsavel_cancelamento: $cookies.get('id'),
            obs_cancelamento: $scope.motivoCancelamento
        };
        ReservasService.Put(reservaId, params).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Reserva cancelada com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao cancelar reserva, tente novamente.");

            close(true, 500);
        });
    }
}