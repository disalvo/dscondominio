angular.module('app')
.controller('OcorrenciaAlterarStatusController', OcorrenciaAlterarStatusController);

OcorrenciaAlterarStatusController.$injector = ['$scope', 'close', 'id', 'blockUI', 'toaster', 'OcorrenciasService'];

function OcorrenciaAlterarStatusController($scope, close, id, blockUI, toaster, OcorrenciasService) {

    $scope.ok = ok;
    $scope.fechar = fechar;

    $scope.listaStatus = [];
    $scope.status = '';

    let toasterTitle = "Ocorrência - Alterar status";

    init();

    function init() {
        blockUI.start('Carregando...')
        OcorrenciasService.GetStatus().then((r) => {
            $scope.listaStatus = r.status
            blockUI.stop()
        })
    }

    function ok() {
        blockUI.start('Alterando status...');

        const params = {
            id: id,
            status: $scope.status
        }

        OcorrenciasService.AlterarStatus(params).then(
            function (r) {
                blockUI.stop();
                toaster.pop('success', toasterTitle, "Ocorrência alterada com sucesso.");
                close(true, 500);
            },
            function () {
                toaster.pop('error', toasterTitle, "Falha ao realizar operação solicitada, tente novamente.");
            }
        );
    }

    function fechar() {
        close(false, 500);
    }
}