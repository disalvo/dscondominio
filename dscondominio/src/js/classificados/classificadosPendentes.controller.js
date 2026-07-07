angular.module('app')
    .controller('ClassificadosPendentesController', ClassificadosPendentesController);

ClassificadosPendentesController.$injector = ['$state','$scope', 'ClassificadosService', 'toaster', 'ModalService', 'blockUI', 'UsuariosService', 'config', '$timeout'];

function ClassificadosPendentesController($state, $scope, ClassificadosService, toaster, ModalService, blockUI, UsuariosService, config, $timeout) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};
    $scope.urlImagens = config.apiImagens.replace('images/', '');

    $scope.filtrar = filtrar;
    $scope.ativar = ativar;
    $scope.desativar = desativar;
    $scope.detalhes = detalhes;

    let toasterTitle = 'Classificados';

    init();

    function init() {
        blockUI.start('Carregando...');
        UsuariosService.GetCondominiosByEmpresaUsuario().then(
            function (r) {
                $scope.condominios = r;
                blockUI.stop();
            }
        );
    }

    function filtrar() {
        if(angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '') {
            toaster.error(toasterTitle, 'Selecione uma condomínio.');
            return false;
        }

        carregarClassificados();
    }

    function carregarClassificados() {
        blockUI.start('Carregando...');

        $scope.filtro.status = 'pendente';

        ClassificadosService.GetList($scope.filtro).then(
            function (r) {
                $scope.classificados = r;
                blockUI.stop();
            }
        );

    }

    function desativar(id) {
        ativarDesativar(id, {situacao: 'encerrado'})
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.success(toasterTitle, 'Anúncio desativado com sucesso.');
                        filtrar();
                    }, 0);
                },
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.error(toasterTitle, 'Problema ao processar operação, tente novamente.');
                    }, 0);
                }
            );
    }

    function ativar(id) {
        ativarDesativar(id, {situacao: 'ativo'})
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.success(toasterTitle, 'Anúncio ativado com sucesso.');
                        filtrar();
                    }, 0);
                },
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.error(toasterTitle, 'Problema ao processar operação, tente novamente.');
                    }, 0);
                }
            );
    }

    function ativarDesativar(id, obj) {
        blockUI.start('Processando...');

        return ClassificadosService.Ativar(id, obj);
    }

    function detalhes(obj) {
        ModalService.showModal({
            templateUrl: "views/classificados/detalhes.html",
            controller: "ClassificadosDetalhesController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                obj: obj
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {
            });
        });
    }
}