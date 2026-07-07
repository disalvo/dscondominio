'use strict'

let gulp = require('gulp');
let browserSync = require('browser-sync').create();
let sass = require('gulp-sass');
let autoprefixer = require('gulp-autoprefixer');
let cssmin = require('gulp-cssmin');
let rename = require('gulp-rename');
let runSequence = require('run-sequence');
let modRewrite = require('connect-modrewrite');
let util = require('util');
let uncache = require('gulp-uncache');

function browserSyncInit(baseDir, files, browser) {
    browser = browser === undefined ? 'default' : browser;

    let routes = null;
    if(baseDir === 'src' || (util.isArray(baseDir) && baseDir.indexOf('src') !== -1)) {
        routes = {
            '/node_modules': './node_modules'
        };
    }

    browserSync.instance = browserSync.init(files, {
        startPath: '/',
        server: {
            baseDir: baseDir,
            middleware: modRewrite([
                '!\\.\\w+$ /index.html [L]'
            ]),
            routes: routes
        },
        browser: browser
    });
}

gulp.paths = {
    dist: 'dist/',
    src: 'src/',
    vendors: 'dist/vendors/'
};

let paths = gulp.paths;

require('require-dir')('./gulp-tasks');

// Static Server + watching scss/html files
gulp.task('serve', ['sass'], function() {

    browserSyncInit(['./src', './']);

    gulp.watch(paths.src + 'scss/**/*.scss', ['sass']);
    gulp.watch(paths.src + '**/*.html').on('change', browserSync.reload);
    gulp.watch(paths.src + 'js/**/*.js').on('change', browserSync.reload);
});

// Static Server without watching scss files
gulp.task('serve:lite', function() {

    browserSync.init({
        server: ['./', './src']
    });

    gulp.watch(paths.src + '**/*.css').on('change', browserSync.reload);
    gulp.watch(paths.src + '**/*.html').on('change', browserSync.reload);
    gulp.watch(paths.src + 'js/**/*.js').on('change', browserSync.reload);

});

gulp.task('serve:dist', function() {
    browserSync.init({
        server: ['./dist']
    });
});

gulp.task('sass', ['compile-vendors'], function() {
    return gulp.src(paths.src + '/scss/style.scss')
        .pipe(sass())
        .pipe(autoprefixer())
        .pipe(gulp.dest(paths.src + 'css'))
        .pipe(cssmin())
        .pipe(rename({suffix: '.min'}))
        .pipe(gulp.dest(paths.src + 'css'))
        .pipe(browserSync.stream());
});

gulp.task('sass:watch', function() {
    gulp.watch(paths.src + 'scss/**/*.scss', ['sass']);
});

gulp.task('default', ['serve']);
