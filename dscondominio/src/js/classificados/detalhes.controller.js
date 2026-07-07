angular.module('app')
    .controller('ClassificadosDetalhesController', ClassificadosDetalhesController);

ClassificadosDetalhesController.$injector = ['$state','$scope', 'toaster', '$timeout', 'obj', '$http', 'close', 'config'];

function ClassificadosDetalhesController($state, $scope, toaster, $timeout, obj, $http, close, config) {

    $scope.fechar = fechar;

    $scope.tituloModal = obj.titulo;
    $scope.obj = obj;
    $scope.urlImagens = config.apiImagens.replace('images/', '');

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }
}