angular.module('app')
    .controller('CategoriasAdicionarController', CategoriasAdicionarController);

CategoriasAdicionarController.$injector = ['$state', '$scope', 'id', 'toaster', '$timeout', 'blockUI', 'CategoriasService', 'close'];

function CategoriasAdicionarController($state, $scope, id, toaster, $timeout, blockUI, CategoriasService, close) {

    $scope.salvar = salvar;
    $scope.onClickDefinirValor = onClickDefinirValor;

    $scope.enviando = false;
    $scope.categoria = {};

    let toasterTitle = 'Categoria';

    init();

    function init() {
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            blockUI.start('Carregando categoria...');
            CategoriasService.Get(id)
                .then(function (r) {
                    $scope.categoria = r;

                    if (r.valor !== null) {
                        $scope.categoria.definirValor = true;
                    }

                    blockUI.stop();
                });
        }
    }

    function salvar() {
        $scope.enviando = true;
        blockUI.start('Cadastrando categoria...');

        let promise = {};
        let msgSucesso = '';
        let msgErro = '';

        if(angular.isDefined(id)) {
            promise = CategoriasService.Update(id, $scope.categoria);
            msgSucesso = "Categoria editada com sucesso.";
            msgErro = "Falha ao editar categoria, tente novamente.";
        } else {
            promise = CategoriasService.Post($scope.categoria);
            msgSucesso = "Categoria(s) cadastrada(s) com sucesso.";
            msgErro = "Falha ao cadastrar categoria, tente novamente.";
        }

        promise.then(
            function (r) {
                $scope.categoria = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, msgSucesso);
                    fechar();
                }, 0);
            },
            function (r) {
                $scope.categoria = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('error', toasterTitle, msgErro);
                }, 0);
            },
        );
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }

    function onClickDefinirValor() {
        if (!$scope.categoria.definirValor) {
            $scope.categoria.valor = null;
        }
    }
}