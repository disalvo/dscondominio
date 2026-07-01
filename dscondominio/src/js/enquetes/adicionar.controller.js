angular.module('app')
    .controller('AdicionarEnqueteController', AdicionarEnqueteController);

AdicionarEnqueteController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'EnquetesService', 'viaCep', '$http', 'id', 'close', 'condominioId'];

function AdicionarEnqueteController($state, $scope, $cookies, toaster, $timeout, blockUI, EnquetesService, viaCep, $http, id, close, condominioId) {

    $scope.salvar = salvar;
    $scope.fechar = fechar;
    $scope.adicionarOpcao = adicionarOpcao;
    $scope.excluirOpcao = excluirOpcao;
    $scope.validarOpcoes = validarOpcoes;

    $scope.tituloModal = (angular.isDefined(id) ? 'Editar' : 'Cadastrar') + ' Enquete';
    $scope.enviando = false;
    $scope.enquete = {
        condominio_id: condominioId,
        opcoes: []
    };

    let toasterTitle = 'Enquetes';

    init();

    function init() {
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            blockUI.start('Carregando enquete...');
            EnquetesService.Get(id)
                .then(function (r) {
                    $scope.enquete = r;
                    blockUI.stop();
                });
        }
    }

    function salvar() {
        $scope.enviando = true;
        blockUI.start('Processando...');

        if(angular.isDefined(id)) {
            promise = EnquetesService.Put(id, $scope.enquete);
            msgSucesso = "Enquete editada com sucesso.";
            msgErro = "Falha ao editar enquete, tente novamente.";
        } else {
            promise = EnquetesService.Post($scope.enquete);
            msgSucesso = "Enquete cadastrado com sucesso.";
            msgErro = "Falha ao editar enquete, tente novamente.";
        }

        promise.then(
            function (r) {
                $scope.enquete = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, msgSucesso);
                    fechar();
                }, 0);
            },
            function (r) {
                $scope.enquete = {};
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

    function adicionarOpcao() {
        $scope.enquete.opcoes.push({
            opcao: ""
        });
    }

    function excluirOpcao(index) {
        $scope.enquete.opcoes.splice(index, 1);
    }

    function validarOpcoes() {
        if(angular.isUndefined($scope.enquete.opcoes)) {
            return true;
        }

        if($scope.enquete.opcoes.length <= 1) {
            return true;
        }

        let erro = false;

        $scope.enquete.opcoes.forEach(o => {
            if(angular.isUndefined(o.opcao) || o.opcao === '') {
                erro = true;
            }
        });
        return erro;
    }

}