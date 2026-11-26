package com.streetlens.portfolio.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Lets the React app own client-side routes: any extension-less path that is not an API or
 * actuator call is forwarded to the bundled {@code index.html}.
 */
@Controller
public class SpaForwardController {

    @GetMapping({
        "/{path:^(?!api$|actuator$)[^\\.]*$}",
        "/{path:^(?!api$|actuator$)[^\\.]*$}/{rest:[^\\.]*}"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
