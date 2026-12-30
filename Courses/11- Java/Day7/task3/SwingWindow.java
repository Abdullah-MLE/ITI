package task3;

import javax.swing.ImageIcon;
import javax.swing.JFrame;
import javax.swing.JLabel;

class SwingWindow extends JFrame {
    JLabel label;

    void showWindow() {
        this.setTitle("Moving Ball");
        this.setSize(600, 400);
        this.setLayout(null);
        this.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        ImageIcon ball = new ImageIcon(getClass().getResource("image.png"));
        label = new JLabel(ball);
        label.setBounds(100, 200, 50, 50);
        this.add(label);

        this.setLocationRelativeTo(null);
        this.setVisible(true);
    }
}
