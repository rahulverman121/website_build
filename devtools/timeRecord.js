var timeRecord = (function() {
    var tests = {};
    var startTime;

    var getDescription = function (context) {
        switch (context) {
            case 'appLaunch':
                return 'loading files and launching application';
            case 'vodLaunch':
                return 'Launching time for vod from portal';
            case 'nav-1':
                return 'navigation from vod main menu screen to vod asset screen';
            case 'nav-2':
                return 'navigation from vod asset screen to vod asset detail screen';
        }
    }
    var start = function(time) {
        startTime = time;
    }

    var stop = function (time, context) {
        tests[context] = {}
        tests[context].startTime = startTime;
        tests[context].endTime = time;
        tests[context].execTime = time - startTime;
        tests[context].desc = getDescription(context);
    }

    var getResults = function () {
        return JSON.stringify(tests)
    }
    return {
        start: start,
        stop: stop,
        getResults: getResults
    }
})();