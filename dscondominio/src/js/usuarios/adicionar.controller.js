angular.module('app')
    .controller('UsuariosAdicionarController', UsuariosAdicionarController);

UsuariosAdicionarController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'close', 'condominioId'];

function UsuariosAdicionarController($state, $scope, id, $cookies, toaster, $timeout, blockUI, UsuariosService, close, condominioId) {

    $scope.salvar = salvar;
    $scope.onSelectPerfil = onSelectPerfil;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.modalTitle = "Cadastrar Usuário";
    $scope.enviando = false;
    $scope.usuario = {
        condominioId: condominioId,
        perfil: 'M'
    };
    $scope.perfis = [
        {id:'A', nome: 'Administrador'},
        {id:'M', nome: 'Morador'},
        {id:'S', nome: 'Síndico'},
        {id:'P', nome: 'Portaria'},
        {id:'Z', nome: 'Zelador'},
    ];

    let toasterTitle = 'Usuários';

    init();

    function init() {
        // verificando se é uma edição
        if(angular.isDefined(id)) {
            $scope.modalTitle = "Editar Usuário";

            blockUI.start('Carregando usuário...');
            UsuariosService.Get(id)
                .then(function (r) {
                    $scope.usuario = r;
                    blockUI.stop();
                });
        }
    }

    function onSelectPerfil() {
        if($scope.usuario.perfil === 'A') {
            $scope.usuario.condominioId = '';
        }

        if($scope.usuario.perfil === 'M') {
            $scope.usuario.condominioId = condominioId;
        }

        if($scope.usuario.perfil === 'Z' || $scope.usuario.perfil === 'S') {
            $scope.usuario.bloco = '0';
            $scope.usuario.unidade = '0';
        }
    }

    function salvar() {
        $scope.enviando = true;
        blockUI.start('Cadastrando usuário...');

        let promise = {};
        let msgSucesso = '';
        let msgErro = '';

        if(angular.isDefined(id)) {
            promise = UsuariosService.Put(id, $scope.usuario);
            msgSucesso = "Usuário editado com sucesso.";
            msgErro = "Falha ao editar usuário, tente novamente.";
        } else {
            promise = UsuariosService.Post($scope.usuario);
            msgSucesso = "Usuário cadastrado com sucesso.";
            msgErro = "Falha ao cadastrar usuário, tente novamente.";
        }

        promise
            .then(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('success', toasterTitle, msgSucesso);
                        fechar();
                    }, 0);
                })
            .catch(
                function (r) {
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('error', toasterTitle, r.msg);
                    }, 0);
                }
            );
    }

    function fechar() {
        $('.modal').modal('hide');
        close(null, 500);
    }
}
