angular.module('app')
    .controller('RenomearDocumentoController', RenomearDocumentoController);

RenomearDocumentoController.$injector = ['$scope', 'close', 'id', 'titulo', 'blockUI', 'toaster', '$cookies', 'DocumentosService'];

function RenomearDocumentoController($scope, close, id, titulo, blockUI, toaster, $cookies, DocumentosService) {

    $scope.documento = {
        id: id,
        titulo: titulo,
    };

    $scope.salvar = salvar;
    $scope.fechar = fechar;
    $scope.habilitarBotaoSalvar = habilitarBotaoSalvar;

    init();

    function init() {
    }

    function salvar() {
        blockUI.start('Renomeando...');

        DocumentosService.Put(id, $scope.documento).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Documento renomeado com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao renomear, tente novamente.");

            close(true, 500);
        });
    }

    function fechar() {
        close(false, 500);
    }

    function habilitarBotaoSalvar() {
        return (
            angular.isDefined($scope.documento.titulo)
            && $scope.documento.titulo !== ''
            && $scope.documento.titulo.length >= 3
        );
    }
}
