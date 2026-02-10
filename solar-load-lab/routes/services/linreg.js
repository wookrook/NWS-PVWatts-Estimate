// services/linreg.js
// Simple linear regression via normal equation: beta = (X^T X)^-1 X^T y
// This is MVP-quality for small datasets. Later we can switch to a robust library or regularization.

function transpose(A) {
    return A[0].map((_, i) => A.map((row) => row[i]));
}

function matMul(A, B) {
    const rows = A.length;
    const cols = B[0].length;
    const mid = B.length;
    const out = Array.from({ length: rows }, () => Array(cols).fill(0));

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let sum = 0;
            for (let k = 0; k < mid; k++) sum += A[r][k] * B[k][c];
            out[r][c] = sum;
        }
    }
    return out;
}

function matVecMul(A, v) {
    return A.map((row) => row.reduce((sum, x, i) => sum + x * v[i], 0));
}

// Gaussian elimination for matrix inverse (small n)
function invertMatrix(M) {
    const n = M.length;
    const A = M.map((row) => row.slice());
    const I = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => (r === c ? 1 : 0)),
    );

    for (let i = 0; i < n; i++) {
        // Find pivot
        let pivot = A[i][i];
        if (Math.abs(pivot) < 1e-12) {
            // swap with a lower row
            let swapRow = -1;
            for (let r = i + 1; r < n; r++) {
                if (Math.abs(A[r][i]) > 1e-12) {
                    swapRow = r;
                    break;
                }
            }
            if (swapRow === -1)
                throw new Error("Matrix not invertible (singular).");
            [A[i], A[swapRow]] = [A[swapRow], A[i]];
            [I[i], I[swapRow]] = [I[swapRow], I[i]];
            pivot = A[i][i];
        }

        // Normalize row
        for (let c = 0; c < n; c++) {
            A[i][c] /= pivot;
            I[i][c] /= pivot;
        }

        // Eliminate other rows
        for (let r = 0; r < n; r++) {
            if (r === i) continue;
            const factor = A[r][i];
            for (let c = 0; c < n; c++) {
                A[r][c] -= factor * A[i][c];
                I[r][c] -= factor * I[i][c];
            }
        }
    }

    return I;
}

function fitLinearRegression(X, y, lambda = 1e-6) {
    const Xt = transpose(X);
    const XtX = matMul(Xt, X);

    // ✅ Ridge: add λ to diagonal (except intercept if you want)
    for (let i = 0; i < XtX.length; i++) {
        XtX[i][i] += lambda;
    }

    const XtXInv = invertMatrix(XtX);

    const yCol = y.map((v) => [v]);
    const XtY = matMul(Xt, yCol);
    const betaCol = matMul(XtXInv, XtY);
    return betaCol.map((row) => row[0]);
}

function predict(beta, x) {
    return beta.reduce((sum, b, i) => sum + b * x[i], 0);
}

module.exports = { fitLinearRegression, predict };
