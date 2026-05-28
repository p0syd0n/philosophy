#include <stdio.h>
#include <stdlib.h>

int main() {
    printf("Running model\n");

    FILE* file = fopen("log.json", "w");

    fprintf(file, "{\"time:\" \"%d\"}", rand());

    fclose(file);
    printf("Finished running model\n");
    return 0;
}