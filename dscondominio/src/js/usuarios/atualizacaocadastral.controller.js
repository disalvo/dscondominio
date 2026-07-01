angular.module('app')
    .controller('AtualizacaoCadastralController', AtualizacaoCadastralController);

AtualizacaoCadastralController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'config'];

function AtualizacaoCadastralController($state, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, config) {

    $scope.enviar = enviar;
    $scope.incluirMorador = incluirMorador;
    $scope.removerMorador = removerMorador;
    $scope.incluirVeiculo = incluirVeiculo;
    $scope.removerVeiculo = removerVeiculo;
    $scope.incluirPet = incluirPet;
    $scope.removerPet = removerPet;

    $scope.form = {
        periodo_manha: false,
        periodo_tarde: false,
        periodo_noite: false,
    };
    $scope.morador = {};
    $scope.moradores = [];
    $scope.veiculo = {};
    $scope.veiculos = [];
    $scope.pet = {};
    $scope.pets = [];

    init();

    function init() {
        blockUI.start('Carregando dados...');
        UsuariosService.GetAtualizacaoCadastral().then(
            function (r) {
                if(angular.isDefined(r.geral)) {
                    $scope.form = r.geral;
                }

                if(angular.isDefined(r.moradores)) {
                    $scope.moradores = r.moradores;
                }

                if(angular.isDefined(r.veiculos)) {
                    $scope.veiculos = r.veiculos;
                }

                if(angular.isDefined(r.pets)) {
                    $scope.pets = r.pets;
                }

                blockUI.stop();
            },
            function (r) {
                toaster.pop('error', 'Atualização cadastral', 'Erro ao carregar dados.');
                blockUI.stop();
            }
        );
    }

    function incluirMorador() {
        let morador = $scope.morador;

        if (angular.isUndefined(morador.nome) || angular.isUndefined(morador.idade)) {
            toaster.error('Moradores', 'Favor, preencher os campos de morador marcados como obrigatório');
            return false;
        }

        $scope.moradores.push(morador);
        $scope.morador = {};
        toaster.success('Moradores', 'Morador incluído. Repita a operação para adicionar mais moradores.');
    }

    function removerMorador(index) {
        $scope.moradores.splice(index, 1);
    }

    function incluirVeiculo() {
        let v = $scope.veiculo;

        if (angular.isUndefined(v.marca) || angular.isUndefined(v.modelo) || angular.isUndefined(v.cor) || angular.isUndefined(v.placa)) {
            toaster.error('Veículos', 'Favor, preencher os campos de veículo marcados como obrigatório');
            return false;
        }

        $scope.veiculos.push(v);
        $scope.veiculo = {};
        toaster.success('Veículos', 'Veículo incluído. Repita a operação para adicionar mais veículos.');
    }

    function removerVeiculo(index) {
        $scope.veiculos.splice(index, 1);
    }

    function incluirPet() {
        let v = $scope.pet;

        if (angular.isUndefined(v.nome) || angular.isUndefined(v.raca) || angular.isUndefined(v.porte)) {
            toaster.error('Pets', 'Favor, preencher os campos de pet marcados como obrigatório');
            return false;
        }

        $scope.pets.push(v);
        $scope.pet = {};
        toaster.success('Pets', 'Pet incluído. Repita a operação para adicionar mais pets.');
    }

    function removerPet(index) {
        $scope.pets.splice(index, 1);
    }

    function enviar() {
        if (angular.isUndefined($scope.form.tipo)) {
            toaster.error('Erro', 'Informe se é proprietário ou inquilino.');
            return;
        }

        if (angular.isUndefined($scope.form.desde)) {
            toaster.error('Erro', 'Informe desde quando é proprietário ou inquilino.');
            return;
        }

        if (!$scope.form.periodo_manha && !$scope.form.periodo_tarde && !$scope.form.periodo_noite) {
            toaster.error('Erro', 'Informe ao menos um período.');
            return;
        }

        if ($scope.moradores.length === 0) {
            toaster.error('Erro', 'Deve ser incluído ao menos um morador.');
            return;
        }

        blockUI.start('Enviando...');

        let dados = {
            geral: $scope.form,
            moradores: $scope.moradores,
            veiculos: $scope.veiculos,
            pets: $scope.pets,
        };

        UsuariosService.AtualizacaoCadastral(dados).then(
            function (r) {
                toaster.pop('success', 'Atualização cadastral', 'Solicitação enviada com sucesso.');
                blockUI.stop();
            },
            function (r) {
                toaster.pop('error', 'Atualização cadastral', 'Falha ao enviar solicitação, tente novamente.');
                blockUI.stop();
            }
        );
    }

    function downloadTemplate() {
        window.open(`${config.apiArquivos.replace('arquivos/', '')}/usuariosTemplate.xlsx`,'_blank');
    }
}
