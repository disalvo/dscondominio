angular.module('app')
    .controller('ConfirmarReservaController', ConfirmarReservaController);

ConfirmarReservaController.$injector = ['$scope', 'close', 'reservaId', 'ReservasService', 'blockUI', 'toaster', '$cookies'];

function ConfirmarReservaController($scope, close, reservaId, ReservasService, blockUI, toaster, $cookies) {

    $scope.ok = function() {
        confirmarReserva(reservaId);
    };

    $scope.close = function() {
        close(false, 500);
    };

    function confirmarReserva(reservaId) {
        blockUI.start('Confirmando reserva...');
        let params = {
            status: 'C',
            data_confirmacao: moment().format('YYYY-MM-DD'),
            responsavel_confirmacao: $cookies.get('id')
        };
        ReservasService.Put(reservaId, params).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Reserva confirmada com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao confirmar reserva, tente novamente.");

            close(true, 500);
        });
    }
}