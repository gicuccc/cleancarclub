@extends('admin.layout', ['title' => 'Login'])

@section('content')
    <div style="min-height: calc(100vh - 80px); display: grid; place-items: center;">
        <div class="card" style="width: min(460px, 100%);">
            <div class="badge">Clean Car Club Admin</div>
            <h1 class="section-title" style="margin-top: 18px;">Sign in</h1>
            <p class="section-copy">Use the administrator account to manage the non-product content that used to live in Shopify.</p>

            @if ($errors->any())
                <div class="alert alert-error">
                    {{ $errors->first() }}
                </div>
            @endif

            <form method="post" action="{{ route('admin.login.store') }}" class="grid">
                @csrf
                <label>
                    Username
                    <input type="text" name="username" value="{{ old('username') }}" required>
                </label>

                <label>
                    Password
                    <input type="password" name="password" required>
                </label>

                <label style="grid-template-columns: auto 1fr; align-items: center;">
                    <input type="checkbox" name="remember" value="1" style="width: auto;">
                    Remember this browser
                </label>

                <button type="submit">Login</button>
            </form>
        </div>
    </div>
@endsection
