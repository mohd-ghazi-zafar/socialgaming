package androidx.constraintlayout.core.motion.utils;

/* JADX INFO: loaded from: classes.dex */
public class LinearCurveFit extends CurveFit {
    private static final String TAG = "LinearCurveFit";
    private boolean mExtrapolate = true;
    double[] mSlopeTemp;
    private double[] mT;
    private double mTotalLength;
    private double[][] mY;

    public LinearCurveFit(double[] time, double[][] y) {
        this.mTotalLength = Double.NaN;
        char c = 0;
        int dim = y[0].length;
        this.mSlopeTemp = new double[dim];
        this.mT = time;
        this.mY = y;
        if (dim > 2) {
            double sum = 0.0d;
            double lastx = 0.0d;
            double lasty = 0.0d;
            int i = 0;
            while (i < time.length) {
                double px = y[i][c];
                double py = y[i][c];
                if (i > 0) {
                    sum += Math.hypot(px - lastx, py - lasty);
                }
                lastx = px;
                lasty = py;
                i++;
                dim = dim;
                c = 0;
            }
            this.mTotalLength = 0.0d;
        }
    }

    private double getLength2D(double t) {
        LinearCurveFit linearCurveFit = this;
        double d = 0.0d;
        if (Double.isNaN(linearCurveFit.mTotalLength)) {
            return 0.0d;
        }
        int n = linearCurveFit.mT.length;
        int n2 = 0;
        if (t <= linearCurveFit.mT[0]) {
            return 0.0d;
        }
        if (t >= linearCurveFit.mT[n - 1]) {
            return linearCurveFit.mTotalLength;
        }
        double sum = 0.0d;
        double last_x = 0.0d;
        double last_y = 0.0d;
        int i = 0;
        while (i < n - 1) {
            double px = linearCurveFit.mY[i][n2];
            double py = linearCurveFit.mY[i][1];
            if (i > 0) {
                sum += Math.hypot(px - last_x, py - last_y);
            }
            last_x = px;
            last_y = py;
            if (t == linearCurveFit.mT[i]) {
                return sum;
            }
            if (t >= linearCurveFit.mT[i + 1]) {
                i++;
                linearCurveFit = this;
                n2 = n2;
                d = d;
            } else {
                double h = linearCurveFit.mT[i + 1] - linearCurveFit.mT[i];
                double x = (t - linearCurveFit.mT[i]) / h;
                double x1 = linearCurveFit.mY[i][n2];
                double x2 = linearCurveFit.mY[i + 1][n2];
                double y1 = linearCurveFit.mY[i][1];
                double y2 = linearCurveFit.mY[i + 1][1];
                return sum + Math.hypot(py - (((1.0d - x) * y1) + (y2 * x)), px - (((1.0d - x) * x1) + (x2 * x)));
            }
        }
        return d;
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public void getPos(double t, double[] v) {
        int n = this.mT.length;
        int dim = this.mY[0].length;
        boolean z = this.mExtrapolate;
        double[] dArr = this.mT;
        if (z) {
            double d = dArr[0];
            double[] dArr2 = this.mT;
            if (t <= d) {
                getSlope(dArr2[0], this.mSlopeTemp);
                for (int j = 0; j < dim; j++) {
                    v[j] = this.mY[0][j] + ((t - this.mT[0]) * this.mSlopeTemp[j]);
                }
                return;
            }
            if (t >= dArr2[n - 1]) {
                getSlope(this.mT[n - 1], this.mSlopeTemp);
                for (int j2 = 0; j2 < dim; j2++) {
                    v[j2] = this.mY[n - 1][j2] + ((t - this.mT[n - 1]) * this.mSlopeTemp[j2]);
                }
                return;
            }
        } else {
            if (t <= dArr[0]) {
                for (int j3 = 0; j3 < dim; j3++) {
                    v[j3] = this.mY[0][j3];
                }
                return;
            }
            if (t >= this.mT[n - 1]) {
                for (int j4 = 0; j4 < dim; j4++) {
                    v[j4] = this.mY[n - 1][j4];
                }
                return;
            }
        }
        for (int i = 0; i < n - 1; i++) {
            if (t == this.mT[i]) {
                for (int j5 = 0; j5 < dim; j5++) {
                    v[j5] = this.mY[i][j5];
                }
            }
            if (t < this.mT[i + 1]) {
                double h = this.mT[i + 1] - this.mT[i];
                double x = (t - this.mT[i]) / h;
                for (int j6 = 0; j6 < dim; j6++) {
                    double y1 = this.mY[i][j6];
                    double y2 = this.mY[i + 1][j6];
                    v[j6] = ((1.0d - x) * y1) + (y2 * x);
                }
                return;
            }
        }
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public void getPos(double t, float[] v) {
        int n = this.mT.length;
        int dim = this.mY[0].length;
        boolean z = this.mExtrapolate;
        double[] dArr = this.mT;
        if (z) {
            double d = dArr[0];
            double[] dArr2 = this.mT;
            if (t <= d) {
                getSlope(dArr2[0], this.mSlopeTemp);
                for (int j = 0; j < dim; j++) {
                    v[j] = (float) (this.mY[0][j] + ((t - this.mT[0]) * this.mSlopeTemp[j]));
                }
                return;
            }
            if (t >= dArr2[n - 1]) {
                getSlope(this.mT[n - 1], this.mSlopeTemp);
                for (int j2 = 0; j2 < dim; j2++) {
                    v[j2] = (float) (this.mY[n - 1][j2] + ((t - this.mT[n - 1]) * this.mSlopeTemp[j2]));
                }
                return;
            }
        } else {
            if (t <= dArr[0]) {
                for (int j3 = 0; j3 < dim; j3++) {
                    v[j3] = (float) this.mY[0][j3];
                }
                return;
            }
            if (t >= this.mT[n - 1]) {
                for (int j4 = 0; j4 < dim; j4++) {
                    v[j4] = (float) this.mY[n - 1][j4];
                }
                return;
            }
        }
        for (int i = 0; i < n - 1; i++) {
            if (t == this.mT[i]) {
                for (int j5 = 0; j5 < dim; j5++) {
                    v[j5] = (float) this.mY[i][j5];
                }
            }
            if (t < this.mT[i + 1]) {
                double h = this.mT[i + 1] - this.mT[i];
                double x = (t - this.mT[i]) / h;
                for (int j6 = 0; j6 < dim; j6++) {
                    double y1 = this.mY[i][j6];
                    double y2 = this.mY[i + 1][j6];
                    v[j6] = (float) (((1.0d - x) * y1) + (y2 * x));
                }
                return;
            }
        }
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public double getPos(double t, int j) {
        int n = this.mT.length;
        boolean z = this.mExtrapolate;
        double[] dArr = this.mT;
        if (z) {
            if (t <= dArr[0]) {
                return this.mY[0][j] + ((t - this.mT[0]) * getSlope(this.mT[0], j));
            }
            if (t >= this.mT[n - 1]) {
                return this.mY[n - 1][j] + ((t - this.mT[n - 1]) * getSlope(this.mT[n - 1], j));
            }
        } else {
            if (t <= dArr[0]) {
                return this.mY[0][j];
            }
            if (t >= this.mT[n - 1]) {
                return this.mY[n - 1][j];
            }
        }
        for (int i = 0; i < n - 1; i++) {
            if (t == this.mT[i]) {
                return this.mY[i][j];
            }
            if (t < this.mT[i + 1]) {
                double h = this.mT[i + 1] - this.mT[i];
                double x = (t - this.mT[i]) / h;
                double y1 = this.mY[i][j];
                double y2 = this.mY[i + 1][j];
                return ((1.0d - x) * y1) + (y2 * x);
            }
        }
        return 0.0d;
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public void getSlope(double t, double[] v) {
        double t2;
        int n = this.mT.length;
        int dim = this.mY[0].length;
        double d = this.mT[0];
        double[] dArr = this.mT;
        if (t <= d) {
            t2 = dArr[0];
        } else if (t < dArr[n - 1]) {
            t2 = t;
        } else {
            t2 = this.mT[n - 1];
        }
        for (int i = 0; i < n - 1; i++) {
            if (t2 <= this.mT[i + 1]) {
                double h = this.mT[i + 1] - this.mT[i];
                for (int j = 0; j < dim; j++) {
                    double y1 = this.mY[i][j];
                    double y2 = this.mY[i + 1][j];
                    v[j] = (y2 - y1) / h;
                }
                return;
            }
        }
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public double getSlope(double t, int j) {
        int n = this.mT.length;
        double d = this.mT[0];
        double[] dArr = this.mT;
        if (t < d) {
            t = dArr[0];
        } else if (t >= dArr[n - 1]) {
            t = this.mT[n - 1];
        }
        for (int i = 0; i < n - 1; i++) {
            if (t <= this.mT[i + 1]) {
                double h = this.mT[i + 1] - this.mT[i];
                double y1 = this.mY[i][j];
                double y2 = this.mY[i + 1][j];
                return (y2 - y1) / h;
            }
        }
        return 0.0d;
    }

    @Override // androidx.constraintlayout.core.motion.utils.CurveFit
    public double[] getTimePoints() {
        return this.mT;
    }
}
