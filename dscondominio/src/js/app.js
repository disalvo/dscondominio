  // Default colors
  let brandPrimary =  '#20a8d8';
  let brandSuccess =  '#4dbd74';
  let brandInfo =     '#63c2de';
  let brandWarning =  '#f8cb00';
  let brandDanger =   '#f86c6b';

  let grayDark =      '#2a2c36';
  let gray =          '#55595c';
  let grayLight =     '#818a91';
  let grayLighter =   '#d1d4d7';
  let grayLightest =  '#f8f9fa';

  angular
  .module('app', [
    'ui.router',
    'ui.router.state.events',
    'ui.bootstrap',
    'oc.lazyLoad',
    'ncy-angular-breadcrumb',
    'angular-loading-bar',
    'ngCookies',
    'ngAnimate',
    'ngMaterial',
    'ngMessages',
    'blockUI',
    'toaster',
    'kendo.directives',
    'angularModalService',
    'ui.mask',
    'ui.utils.masks',
    'angular.viacep',
  ])
  .config(['cfpLoadingBarProvider', 'blockUIConfig', function(cfpLoadingBarProvider, blockUIConfig) {
    cfpLoadingBarProvider.includeSpinner = false;
    cfpLoadingBarProvider.latencyThreshold = 1;

    blockUIConfig.autoBlock = false;
  }])
  .config(function ($locationProvider) {
      $locationProvider.hashPrefix('');
      $locationProvider.html5Mode(true);
  })
  .run(['$rootScope', '$state', '$stateParams', 'AuthService', '$timeout', '$cookies', 'ModalService',
      function($rootScope, $state, $stateParams, AuthService, $timeout, $cookies, ModalService) {

        kendo.culture("pt-BR");

        // ocultando o menu
          $timeout(function () {
              $('a.nav-link').on('click', function (e) {
                  if(!$(e.currentTarget).hasClass('nav-dropdown-toggle'))
                      $('body').toggleClass('sidebar-mobile-show')

              });
          }, 1000);

        $rootScope.$on('$stateChangeSuccess',function(){
          document.body.scrollTop = document.documentElement.scrollTop = 0;
        });
        $rootScope.$state = $state;

        $rootScope.$on("$stateChangeStart", function(event, toState, toParams, fromState, fromParams) {

            if(toState.authenticate && !AuthService.isAuthenticated()) {
                $timeout(function() {
                    $state.go('appSimple.login');
                    event.preventDefault();
                });
            } else {
                if (toState.name === "appSimple.login" && AuthService.isAuthenticated()) {
                    $timeout(function() {
                        $state.go('app.main');
                        event.preventDefault();
                    });
                }

                AuthService.refreshSession();
            }

            $rootScope.logout = logout;
            $rootScope.possuiPermissao = possuiPermissao;
            $rootScope.credenciais = AuthService.getCredentials();
            $rootScope.showUserInfo = showUserInfo;
            $rootScope.faleComSindico = faleComSindico;

            function logout() {
                AuthService.Logout().then(function (response) {
                    if(!response.error)
                        $state.go('appSimple.login');
                });
            }

            function possuiPermissao(perfil) {
                let perfilLogado = $cookies.get('perfil');

                if(Array.isArray(perfil))
                    return (perfil.indexOf(perfilLogado) !== -1);


            }

            function showUserInfo() {
                ModalService.showModal({
                    templateUrl: "views/usuarios/info.html",
                    controller: "UsuarioInfoController",
                    bodyClass: 'modal-primary',
                    preClose: (modal) => { modal.element.modal('hide'); },
                    inputs: {
                        credenciais: $rootScope.credenciais
                    }
                }).then(function(modal) {
                    modal.element.modal();
                    modal.close.then(function() {});
                });
            }

            function faleComSindico() {
                ModalService.showModal({
                    templateUrl: "views/usuarios/contato.html",
                    controller: "ContatoController",
                    bodyClass: 'modal-primary',
                    preClose: (modal) => { modal.element.modal('hide'); },
                    inputs: {
                        credenciais: $rootScope.credenciais
                    }
                }).then(function(modal) {
                    modal.element.modal();
                    modal.close.then(function() {});
                });
            }
        });

    return $rootScope.$stateParams = $stateParams;
  }]);
