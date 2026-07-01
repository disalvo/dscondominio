angular.module('app')
    .controller('EditarCondominioController', EditarCondominioController);

EditarCondominioController.$injector = ['$stateParams', '$state', '$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'CondominiosService', 'viaCep', '$http'];

function EditarCondominioController($stateParams, $state, $scope, $cookies, toaster, $timeout, blockUI, CondominiosService, viaCep, $http) {

    $scope.salvar = salvar;
    $scope.fechar = fechar;
    $scope.buscarCep = buscarCep;
    $scope.adicionarBloco = adicionarBloco;
    $scope.excluirBloco = excluirBloco;
    $scope.onChangeReservasBloquearDatasAcima = onChangeReservasBloquearDatasAcima;

    $scope.bloco = {};
    $scope.blocos = [];

    let id = $stateParams.id;
    let toasterTitle = 'Condomínios';

    init();

    function init() {
        $scope.tituloCard = 'Editar  Condomínio';
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            blockUI.start('Carregando condomínio...');
            CondominiosService.Get(id)
                .then(function (r) {
                    $scope.condominio = r;
                    $scope.condominio.estado = $scope.condominio.uf;
                    // force config to be an object
                    if (Array.isArray($scope.condominio.config)) {
                        $scope.condominio.config = {}
                    }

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
        blockUI.start('Editando condomínio...');

        promise = CondominiosService.Update(id, $scope.condominio);
        msgSucesso = "Condomínio editado com sucesso.";
        msgErro = "Falha ao editar condomínio, tente novamente.";

        promise.then(
            function (r) {
                $scope.condominio = r;
                $scope.condominio.estado = $scope.condominio.uf;

                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, msgSucesso);
                }, 0);
            },
            function (r) {
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('error', toasterTitle, msgErro);
                }, 0);
            },
        );
    }

    function fechar() {
        $state.go("app.condominios.listar");
    }

    function adicionarBloco() {
        if(angular.isUndefined($scope.bloco.numero) || $scope.bloco.numero === '' || angular.isUndefined($scope.bloco.nome) || $scope.bloco.nome === '') {
            toaster.error(toasterTitle, 'Os campos número e nome devem ser preenchidos.');
            return false;
        }

        if (angular.isUndefined($scope.condominio.config.blocos)) {
            $scope.condominio.config.blocos = [];
        }

        $scope.condominio.config.blocos.push($scope.bloco);
        $scope.bloco = {};
    }

    function excluirBloco(index) {
        $scope.condominio.config.blocos.splice(index, 1);
    }

    function onChangeReservasBloquearDatasAcima() {
        if (!$scope.condominio.config.reservasBloquearDatasAcima) {
            $scope.condominio.config.reservasBloquearDatasAcimaDias = '';
        }
    }

}
