angular.module('app')
    .controller('DocumentosController', DocumentosController);

DocumentosController.$injector = ['$state','$scope', 'DocumentosService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService'];

function DocumentosController($state, $scope, DocumentosService, $cookies, config, toaster, $rootScope, ModalService) {

    $scope.excluir = excluir;
    $scope.download = download;
    $scope.renomear = renomear;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.mainGridOptions = {
        dataSource: {
            transport: {
                read: function (options) {
                    let params = {
                        condominio: $cookies.get('condominio'),
                        tipo: $state.params.tipo
                    };

                    DocumentosService.GetList(params)
                        .then(function (dados) {
                            options.success(dados);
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
        pageable: true,
        filterable: {
            extra: false
        },
        columns: [
            {
                field: "titulo",
                title: "Título"
            },
            {
                field: "condominio",
                title: "Condomínio",
                hidden: (!$rootScope.possuiPermissao(['A', 'S']))
            },
            {
                title: '',
                template:   '<button class="btn btn-sm btn-primary download-documento" ng-click="download(dataItem.id)">' +
                            '     <i class="fa fa-download"></i> Download' +
                            '</button> &nbsp;' +
                            '<button class="btn btn-sm btn-primary renomear-documento" ng-click="renomear(dataItem.id, dataItem.titulo)" ng-show="possuiPermissao([\'A\', \'S\'])">' +
                            '     <i class="fa fa-pencil"></i> Renomear' +
                            '</button> &nbsp;' +
                            '<button class="btn btn-sm btn-danger excluir-documento" ng-click="excluir(dataItem.id)" ng-show="possuiPermissao([\'A\', \'S\'])">' +
                            '     <i class="fa fa-times"></i> Excluir' +
                            '</button>'
            }
        ]
    };

    function renomear(documentoId, titulo) {
        ModalService.showModal({
            templateUrl: "views/documentos/renomear.html",
            controller: "RenomearDocumentoController",
            bodyClass: 'modal-primary',
            inputs: {
                id: documentoId,
                titulo: titulo
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result) {
                    let grid = $('#grid').data("kendoGrid");
                    grid.dataSource.read();
                }
            });
        });
    }

    function excluir(documentoId) {
        if(confirm('Tem certeza que deseja excluir este documento?')) {
            DocumentosService.Delete(documentoId)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Aviso", "Documento excluído com sucesso.");

                        let grid = $('#grid').data("kendoGrid");
                        grid.dataSource.read();
                    }
                });
        }

        return false;
    }

    function download(documentoId) {
        DocumentosService.Get(documentoId)
            .then(function (r) {
                let link = document.createElement('a');
                link.href = config.apiArquivos + r.arquivo;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
            });
    }
}
