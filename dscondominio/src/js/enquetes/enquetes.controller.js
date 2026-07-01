angular.module('app')
    .controller('EnquetesController', EnquetesController);

EnquetesController.$injector = ['$state','$scope', 'EnquetesService', '$timeout', 'config', 'toaster', 'ModalService', 'blockUI', 'UsuariosService'];

function EnquetesController($state, $scope, EnquetesService, $timeout, config, toaster, ModalService, blockUI, UsuariosService) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.filtro = {};

    $scope.filtrar = filtrar;
    $scope.adicionar = adicionar;
    $scope.desativar = desativar;
    $scope.ativar = ativar;
    $scope.excluir = excluir;
    $scope.resultados = resultados;
    $scope.relatorio = relatorio;

    let toasterTitle = 'Enquetes';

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
            toaster.error(toasterTitle, 'Selecione um condomínio.');
            return false;
        }

        carregarGrid();
    }

    function carregarGrid() {
        let filtro = {
            condominio: $scope.filtro.condominio,
        };

        $scope.gridConfig = {
            toolbar: [
                {
                    name: 'adicionar',
                    template: '<a class="btn btn-primary" ng-click="adicionar()" style="color: white;">' +
                        '<i class="fa fa-plus"></i> Adicionar' +
                        '</a>'
                }
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        EnquetesService.GetList(filtro)
                            .then(function (r) {
                                options.success(r);
                            });
                    }
                },
                schema: {
                    model: {
                        id: "id",
                        fields: {
                            id: {type: "number"},
                            titulo: {type: "string"},
                        }
                    }
                },
                pageSize: 20
            },
            height: 600,
            sortable: true,
            pageable: true,
            scrollable: true,
            resizable: true,
            filterable: {
                extra: false
            },
            columns: [
                {
                    title: '',
                    width: 210,
                    command: [
                        {
                            name: "excluir",
                            text: '',
                            template:   '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)" title="Excluir enquete">' +
                                '           <i class="fa fa-times"></i>' +
                                '       </button> &nbsp;'
                        },
                        {
                            name: "editar",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="adicionar(dataItem.id)" title="Alterar enquete">' +
                                '           <i class="fa fa-pencil"></i>' +
                                '       </button> &nbsp;'
                        },
                        {
                            name: "ativar",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="ativar(dataItem.id)" title="Ativar enquete">' +
                                '           <i class="fa fa-square"></i>' +
                                '       </button> &nbsp;',
                            visible: function(e) {
                                return e.situacao === 'encerrado';
                            }
                        },
                        {
                            name: "desativar",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="desativar(dataItem.id)" title="Desativar enquete">' +
                                '           <i class="fa fa-check-square"></i>' +
                                '       </button> &nbsp;',
                            visible: function(e) {
                                return e.situacao === 'ativo';
                            }
                        },
                        {
                            name: "resultados",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="resultados(dataItem)" title="Resultados da enquete">' +
                                '           <i class="fa fa fa-area-chart"></i>' +
                                '       </button> &nbsp;'
                        },
                        {
                            name: "relatorio",
                            text: '',
                            template:   '<button class="btn btn-sm btn-primary" ng-click="relatorio(dataItem.id)" title="Relatório da enquete">' +
                                '           <i class="fa fa fa-file-pdf-o"></i>' +
                                '       </button> &nbsp;'
                        }
                    ]
                },
                {
                    field: "titulo",
                    title: "Enquete",
                },
                {
                    field: "situacaoStr",
                    title: "Situação"
                }
            ]
        };
    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/enquetes/adicionar.html",
            controller: "AdicionarEnqueteController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id,
                condominioId: $scope.filtro.condominio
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

    function update(id, obj) {
        EnquetesService
            .Put(id, obj)
            .then(
                function (r) {
                    $scope.enquete = {};
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.success(toasterTitle, 'Enquete editada com sucesso.');
                    }, 0);
                },
                function (r) {
                    $scope.enquete = {};
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.error(toasterTitle, 'Problema ao editar enquete, tente novamente.');
                    }, 0);
                }
            );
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

    function resultados(dataItem) {
        blockUI.start('Carregando resultados...');

        EnquetesService.Resultados(dataItem.id)
            .then(function (r) {
                ModalService.showModal({
                    templateUrl: "views/enquetes/resultados.html",
                    controller: "ResultadosEnqueteController",
                    bodyClass: 'modal-primary',
                    preClose: (modal) => { modal.element.modal('hide'); },
                    inputs: {
                        resultados: r,
                        enquete: dataItem
                    }
                }).then(function(modal) {
                    modal.element.modal();
                    modal.close.then(function() {});
                });

                blockUI.stop();
            });
    }

    function relatorio(id) {
        blockUI.start('Gerando relatório...');

        EnquetesService.Relatorio(id)
            .then(
                function (r) {
                    let a = document.createElement("a");
                    let file = new Blob([r], {type: 'application/pdf'});
                    a.href = window.URL.createObjectURL(file);
                    a.download = 'relatorio_enquete_votacao_' + moment().format('DD/MM/YYYY');
                    document.body.appendChild(a);
                    a.click();

                    blockUI.stop();
                },
                function (e) {
                    console.log('a');
                }
        );
    }
}