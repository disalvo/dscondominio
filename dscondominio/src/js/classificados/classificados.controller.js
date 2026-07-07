angular.module('app')
    .controller('ClassificadosController', ClassificadosController);

ClassificadosController.$injector = ['$state','$scope', 'ClassificadosService', 'toaster', 'ModalService', 'blockUI', 'UsuariosService', 'config', '$cookies'];

function ClassificadosController($state, $scope, ClassificadosService, toaster, ModalService, blockUI, UsuariosService, config, $cookies) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};
    $scope.categorias = [];
    $scope.urlImagens = config.apiImagens.replace('images/', '');

    $scope.filtrar = filtrar;
    $scope.adicionar = adicionar;
    $scope.ativar = ativar;
    $scope.excluir = excluir;
    $scope.detalhes = detalhes;

    let toasterTitle = 'Classificados';
    let perfil = $cookies.get("perfil");

    init();

    function init() {
        blockUI.start('Carregando...');
        UsuariosService.GetCondominiosByEmpresaUsuario().then(
            function (r) {
                $scope.condominios = r;
                blockUI.stop();
            }
        );

        ClassificadosService.GetCategorias().then(
            function (r) {
                $scope.categorias = r;
                blockUI.stop();
            }
        );
    }

    function filtrar() {
        if(perfil !== 'M' && (angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '')) {
            toaster.error(toasterTitle, 'Selecione um condomínio.');
            return false;
        }

        if(angular.isUndefined($scope.filtro.categoria) || $scope.filtro.categoria === '') {
            toaster.error(toasterTitle, 'Selecione uma categoria.');
            return false;
        }

        carregarClassificados();
    }

    function carregarClassificados() {
        blockUI.start('Carregando...');
        ClassificadosService.GetList($scope.filtro).then(
            function (r) {
                $scope.classificados = r;
                blockUI.stop();
            }
        );

    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/classificados/adicionar.html",
            controller: "AdicionarClassificadosController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {
                filtrar();
            });
        });
    }

    function desativar(id) {
        ativarDesativar(id, {situacao: 'encerrado'});
    }

    function ativar(id) {
        ativarDesativar(id, {situacao: 'ativo'});
    }

    function ativarDesativar(id, obj) {
        blockUI.start('Processando');

        EnquetesService
            .Ativar(id, obj)
            .then(
                function (r) {
                    $scope.enquete = {};
                    $timeout(function () {
                        blockUI.stop();
                        toaster.success(toasterTitle, 'Enquete editada com sucesso.');
                        filtrar();
                    }, 0);
                },
                function (r) {
                    $scope.enquete = {};
                    $timeout(function () {
                        blockUI.stop();
                        toaster.error(toasterTitle, 'Problema ao editar enquete, tente novamente.');
                    }, 0);
                }
            );
    }

    function detalhes(obj) {
    }

    function excluir(id) {
        blockUI.start('Processando...');

        let msgSucesso = "Enquete excluída com sucesso.";
        let msgErro = "Problema ao excluir enquete, tente novamente.";

        EnquetesService
            .Delete(id)
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        toaster.pop('success', toasterTitle, msgSucesso);
                        filtrar();
                    }, 0);
                }
            ).catch(
                function (r) {
                    $scope.enquete = {};
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('error', toasterTitle, msgErro);
                    }, 0);
                }
            );
    }
}
