angular.module('app')
    .controller('EmailsDetalhesController', EmailsDetalhesController);

EmailsDetalhesController.$injector = ['$state','$scope', 'EmailsService', 'id', '$rootScope', 'ModalService', 'blockUI', '$sce'];

function EmailsDetalhesController($state, $scope, EmailsService, id, $rootScope, ModalService, blockUI, $sce) {

    $scope.fechar = fechar;

    $scope.modalTitle = "Detalhes do email";
    $scope.email = {};

    init();

    function init() {
        if(angular.isDefined(id)) {
            blockUI.start('Carregando email...');
            EmailsService.Get(id)
                .then(function (e) {
                    $scope.email = e;
                    $scope.email.html = $sce.trustAsHtml(e.html);
                    blockUI.stop();
                });
        }
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }
}
