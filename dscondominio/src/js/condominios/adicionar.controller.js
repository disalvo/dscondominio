angular.module('app')
    .controller('AdicionarCondominioController', AdicionarCondominioController);

AdicionarCondominioController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'CondominiosService', 'viaCep', '$http', 'id', 'close'];

function AdicionarCondominioController($state, $scope, $cookies, toaster, $timeout, blockUI, CondominiosService, viaCep, $http, id, close) {

    $scope.salvar = salvar;
    $scope.fechar = fechar;
    $scope.buscarCep = buscarCep;

    $scope.tituloModal = (angular.isDefined(id) ? 'Editar' : 'Cadastrar') + ' Condomínio';
    $scope.enviando = false;
    $scope.condominio = {
        config: {
            diasLimiteReserva: 90
        }
    };

    let toasterTitle = 'Condomínios';

    init();

    function init() {
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            blockUI.start('Carregando condomínio...');
            CondominiosService.Get(id)
                .then(function (r) {
                    $scope.condominio = r;
                    $scope.condominio.estado = $scope.condominio.uf;
                    blockUI.stop();
                });
        }
    }

    function buscarCep() {
        if(angular.isDefined($scope.condominio.cep)) {
            blockUI.start('Buscando CEP');

            let key = $http.defaults.headers.common['Authorization-Key'];
            delete $http.defaults.headers.common['Authorization-Key'];

            viaCep.get($scope.condominio.cep).then(function(r) {
                $scope.condominio.endereco = r.logradouro;
                $scope.condominio.bairro = r.bairro;
                $scope.condominio.cidade = r.localidade;
                $scope.condominio.estado = r.uf;

                $http.defaults.headers.common['Authorization-Key'] = key;
                blockUI.stop();
            });
        }
    }

    function salvar() {
        $scope.enviando = true;
        blockUI.start('Cadastrando condomínio...');

        if(angular.isDefined(id)) {
            promise = CondominiosService.Update(id, $scope.condominio);
            msgSucesso = "Condomínio editado com sucesso.";
            msgErro = "Falha ao editar condomínio, tente novamente.";
        } else {
            promise = CondominiosService.Post($scope.condominio);
            msgSucesso = "Condomínio cadastrado com sucesso.";
            msgErro = "Falha ao cadastrar condomínio, tente novamente.";
        }

        promise.then(
            function (r) {
                $scope.condominio = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, msgSucesso);
                    fechar();
                }, 0);
            },
            function (r) {
                $scope.condominio = {};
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

}