package io.github.kimnokdu.dohae;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // 웹뷰는 휴대폰의 글자 크기 설정을 글자에만 적용해서 수식의 분수와 첨자가 겹친다. 그 확대를 끈다(두 손가락 확대는 된다).
        if (getBridge() != null) getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
