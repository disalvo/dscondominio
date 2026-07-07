angular.module('app')
    .controller('CondominiosController', CondominiosController);

CondominiosController.$injector = ['$state','$scope', 'CondominiosService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService'];

function CondominiosController($state, $scope, CondominiosService, $cookies, config, toaster, $rootScope, ModalService) {

    $scope.adicionar    = adicionar;
    $scope.editar       = editar;
    $scope.excluir      = excluir;
    $scope.download     = download;
    $scope.sindicosAdms = sindicosAdms;

    let toasterTitle = 'Condomínios';

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.mainGridOptions = {
        toolbar: [
            "excel",
            {
                name: 'adicionar',
                template:   '&nbsp; <a class="btn btn-primary" ng-click="adicionar()" style="color: white;" title="Cadastar novo condomínio">' +
                            '   <i class="fa fa-plus"></i> Adicionar' +
                            '</a>'
            }
        ],
        excel: {
            fileName: "ListagemCondominios.xlsx",
            allPages: true
        },
        dataSource: {
            transport: {
                read: function (options) {
                    CondominiosService.GetList()
                        .then(function (r) {
                            options.success(r.result);
                        });
                }
            },
            schema: {
                model: {
                    id: "id"
                }
            },
            pageSize: 5
        },
        sortable: true,
        pageable: {
            pageSizes: true
        },
        filterable: {
            extra: false
        },
        columns: [
            {
                field: "nome",
                title: "Condomínio"
            },
            {
                field: "cidade",
                title: "Cidade"
            },
            {
                field: "codigo_erp",
                title: "Código ERP  "
            },
            {
                title: '',
                width: 140,
                template:   '<button class="btn btn-sm btn-primary" ng-click="sindicosAdms(dataItem)" title="Síndicos/Adminitradores">' +
                            '     <i class="fa fa-users"></i>' +
                            '</button> &nbsp;' +
                            '<button class="btn btn-sm btn-primary" ng-click="editar(dataItem.id)" title="Editar">' +
                            '     <i class="fa fa-pencil"></i>' +
                            '</button> &nbsp;' +
                            '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)" title="Excluir">' +
                            '     <i class="fa fa-times"></i>' +
                            '</button>'
            }
        ]
    };

    function sindicosAdms(condominio) {
        ModalService.showModal({
            templateUrl: "views/condominios/sindicosAdms.html",
            controller: "CondominioSindicosAdmsController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                condominio: condominio
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {});
        });
    }

    function adicionar(id) {
        ModalService.showModal({
            templateUrl: "views/condominios/adicionar.html",
            controller: "AdicionarCondominioController",
            bodyClass: 'modal-primary',
            preClose: (modal) => { modal.element.modal('hide'); },
            inputs: {
                id: id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function() {
                let grid = $('#grid').data("kendoGrid");
                grid.dataSource.read();
            });
        });
    }

    function editar(id) {
        $state.go("app.condominios.editar", {"id": id});
    }

    function excluir(id) {
        if(confirm('Tem certeza que deseja excluir este condomínio?')) {
            CondominiosService.Delete(id)
                .then(
                    function () {
                        toaster.pop('success', toasterTitle, "Condomínio excluído com sucesso.");

                        let grid = $('#grid').data("kendoGrid");
                        grid.dataSource.read();
                    },
                    function (r) {
                        toaster.pop('error', toasterTitle, "Erro ao excluir condomínio, tente novamente.");
                    }
                );
        }

        return false;
    }

    function download(documentoId) {
        CondominiosService.Get(documentoId)
            .then(function (r) {
                let link = document.createElement('a');
                link.href = config.apiArquivos + r.arquivo;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
            });
    }
}
