angular.module('app')
    .controller('CondominioSindicosAdmsController', CondominioSindicosAdmsController);

CondominioSindicosAdmsController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'CondominiosService', '$http', 'condominio', 'close'];

function CondominioSindicosAdmsController($state, $scope, $cookies, toaster, $timeout, blockUI, CondominiosService, $http, condominio, close) {

    $scope.salvar = salvar;
    $scope.fechar = fechar;

    $scope.tituloModal = 'Condomínio Síndico/Adm';
    $scope.enviando = false;
    $scope.condominio = condominio;

    let toasterTitle = 'Condomínios';

    init();

    function init() {
        blockUI.start('Carregando...');

        CondominiosService.GetSindicosAdmsCadastrados(condominio.id)
            .then(function (r) {
                $scope.condominio.sindicos = r;
                blockUI.stop();
            });

        $scope.optSindicos = {
            placeholder: "Selecione os usuários ...",
            dataTextField: "nome",
            dataValueField: "id",
            valuePrimitive: true,
            autoBind: true,
            dataSource: {
                serverFiltering: false,
                transport: {
                    read: function (options) {
                        CondominiosService.GetSindicosAdms(condominio.id)
                            .then(function (r) {
                                options.success(r);
                                blockUI.stop();
                            });
                    }
                },
            }
        };
    }

    function salvar() {
        $scope.enviando = true;
        blockUI.start('Gravando dados...');

        promise = CondominiosService.PostSindicosAdms($scope.condominio);

        promise.then(
            function (r) {
                $scope.condominio = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('success', toasterTitle, 'Dados gravados com sucesso.');
                    fechar();
                }, 0);
            },
            function (r) {
                $scope.condominio = {};
                $timeout(function () {
                    blockUI.stop();
                    $scope.enviando = false;
                    toaster.pop('error', toasterTitle, "Falha ao gravar dados, por favor, tente nopvamente.");
                }, 0);
            },
        );
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }

}