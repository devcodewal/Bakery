<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
            'verified' => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
        ]);
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
        $middleware->validateCsrfTokens(except: [
            'payment/xendit-callback',
            'payment/tripay-callback',
            'payment/midtrans-callback',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException $e, \Illuminate\Http\Request $request) {
            \Illuminate\Support\Facades\Log::info('AccessDeniedHttpException caught. Path: ' . $request->path());
            if ($request->is('admin*')) {
                \Illuminate\Support\Facades\Log::info('Redirecting to home.');
                return redirect()->route('home')->with('error', 'Anda tidak memiliki akses ke halaman admin.');
            }
        });

        $exceptions->render(function (Throwable $e, \Illuminate\Http\Request $request) {
            // Let Laravel handle authentication exceptions (redirect to login)
            if ($e instanceof \Illuminate\Auth\AuthenticationException) {
                return null;
            }

            // Let Laravel handle validation exceptions (redirect back with errors)
            if ($e instanceof \Illuminate\Validation\ValidationException) {
                return null;
            }

            $status = $e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface
                ? $e->getStatusCode()
                : 500;

            if (in_array($status, [401, 403, 404, 419, 429, 500, 503])) {
                return \Inertia\Inertia::render('Error', [
                    'status' => $status,
                    'site_settings' => \App\Models\SiteSetting::current(),
                ])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return null;
        });
    })->create();
