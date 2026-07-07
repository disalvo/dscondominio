angular.module('app')
    .controller('ReservaVistoriaController', ReservaVistoriaController);

ReservaVistoriaController.$injector = ['$scope', 'close', 'reservaId', 'ReservasService', 'blockUI', 'toaster'];

function ReservaVistoriaController($scope, close, reservaId, ReservasService, blockUI, toaster) {

    $scope.reserva = {};
    $scope.isLoading = false;
    $scope.vistoria = {
        reservaId,
        situacao: '',
        observacao: ''
    };

    $scope.enviarVistoria = enviarVistoria;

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

    function enviarVistoria() {
        if ($scope.vistoria.situacao === 'NAO_CONFORMIDADE' && $scope.vistoria.observacao === '') {
            toaster.error('Reservas', 'Favor, preencha o campo observação com o motivo da não conformidade.');
            return false;
        }

        blockUI.start('Enviando...');

        ReservasService.EnviarVistoria($scope.vistoria).then(function () {
            blockUI.stop();
            toaster.success('Reservas', 'Vistoria realizada com sucesso.');
            close(true, 500);
        });
    }
}
