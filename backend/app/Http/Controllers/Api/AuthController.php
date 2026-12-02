<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    /**
     * Register a new hospital staff account.
     * The /register route must remain restricted to administrators.
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'role' => [
                'required',
                Rule::in([
                    'doctor',
                    'specialist',
                    'nurse',
                    'receptionist',
                ]),
            ],
        ]);

        // Doctor profiles require an existing hospital.
        $hospitalId = 2;

        if (in_array($validated['role'], ['doctor', 'specialist'], true)) {
            if (!Hospital::whereKey($hospitalId)->exists()) {
                return response()->json([
                    'message' => 'The default hospital does not exist.',
                ], 422);
            }
        }

        $user = DB::transaction(function () use ($validated, $hospitalId) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
            ]);

            if (in_array($validated['role'], ['doctor', 'specialist'], true)) {
                // Generate a unique internal identifier.
                $prefix = $validated['role'] === 'specialist'
                    ? 'SPEC'
                    : 'DOC';

                $licenseNumber = $prefix . '-' . strtoupper(
                    bin2hex(random_bytes(6))
                );

                Doctor::create([
                    'user_id' => $user->id,
                    'hospital_id' => $hospitalId,
                    'department_id' => null,
                    'license_number' => $licenseNumber,
                    'status' => 'active',
                ]);
            }

            return $user;
        });

        return response()->json([
            'message' => 'Staff account and required profile created successfully.',
            'user' => $user,
        ], 201);
    }

    /**
     * Log in a user and issue an API token.
     */
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (
            !$user ||
            !Hash::check($validated['password'], $user->password)
        ) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401);
        }

        $token = $user->createToken('hospital-system')->plainTextToken;

        return response()->json([
            'message' => 'Login successful.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }

    /**
     * Log out the current user by revoking the current API token.
     */
    public function logout(Request $request)
    {
        $user = $request->user();

        if ($user && $user->currentAccessToken()) {
            $user->currentAccessToken()->delete();
        }

        return response()->json([
            'message' => 'Logout successful.',
        ]);
    }
}
