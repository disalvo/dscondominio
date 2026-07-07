angular.module('app')
    .controller('ClassificadosDetalhesController', ClassificadosDetalhesController);

ClassificadosDetalhesController.$injector = ['$state','$scope', 'toaster', '$timeout', 'obj', '$http', 'close'];

function ClassificadosDetalhesController($state, $scope, toaster, $timeout, obj, $http, close) {

    $scope.fechar = fechar;

    $scope.tituloModal = obj.titulo;
    $scope.obj = obj;

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }
}