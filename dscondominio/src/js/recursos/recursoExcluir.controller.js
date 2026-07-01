angular.module('app')
    .controller('RecursoExcluirController', RecursoExcluirController);

RecursoExcluirController.$injector = ['$scope', 'close', 'id', 'RecursosService', 'blockUI', 'toaster'];

function RecursoExcluirController($scope, close, id, RecursosService, blockUI, toaster) {

    $scope.ok = ok;
    $scope.fechar = fechar;

    function ok() {
        if(angular.isDefined(id))
            excluir(id);
    }

    function fechar() {
        close(false, 500);
    }

    function excluir(id) {
        blockUI.start('Excluindo...');

        RecursosService.Delete(id).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Área comum excluída com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao excluir, tente novamente.");

            close(true, 500);
        });
    }
}