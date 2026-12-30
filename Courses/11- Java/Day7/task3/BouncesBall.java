package task3;

class BouncesBall implements Runnable {
    SwingWindow app;
    int x = 100, y = 100;
    int dx = 5, dy = 5;

    BouncesBall(SwingWindow app) {
        this.app = app;
    }

    @Override
    public void run() {
        while (true) {
            try {
                Thread.sleep(20);
                x += dx;
                y += dy;
                if (x <= 0 || x >= 535) dx = -dx; // change x dirction
                if (y <= 0 || y >= 315) dy = -dy; // change y dirction
                app.label.setBounds(x, y, 50, 50);
            } catch (Exception e) {
                System.out.println(e);
            }
        }
    }
}
