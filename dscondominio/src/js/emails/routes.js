angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.emails', {
                    url: "/emails",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Emails'
                    }
                })
                .state('app.emails.listar', {
                    url: '/listar',
                    templateUrl: 'views/emails/listar.html',
                    controller: EmailsController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/emails/emails.controller.js',
                                    'js/emails/emailsDetalhes.controller.js',
                                    'js/services/emails.service.js'
                                ]
                            });
                        }]
                    }
                });
}]);
